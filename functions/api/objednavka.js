import "../../zamek.js";
// /api/objednavka — ordering a subscription from inside the app.
//
// The legal shape comes from the terms (čl. 3 and 4): the customer sees the
// scope, length and total price, presses a button labelled "Objednávka
// zavazující k platbě", and — being a consumer — may tick a SEPARATE
// express request to start the paid service before the 14-day withdrawal
// window closes (§ 1824a (3)). Without that tick a consumer's paid period starts
// only after 14 days; a business customer has no such window.
//
// The price is NOT taken from the request: it is computed from the approved
// price list (web/cenik.json, read by cenik.js). What the browser sends is
// only checked against it, so an order can never be stored — and invoiced —
// for an amount the customer typed instead of the one they were shown. No
// price in the list, no order.
//
// Money still never flows through the app: the customer gets a
// confirmation "in textual form" (the § 1824a (3) record), the operator a
// copy with the billing details. The firm (SimteGen) reads the waiting orders
// itself with a signed request to /api/k-fakturaci (number, months and
// variant only) and dispatches the Faktura workflow, which reads the billing
// details from THIS database and mails the invoice.
//
// GET → the signed-in customer's own orders.

import { json, ted } from "../../spolecne.js";
import { cenaZaMesic, variantaZ, MIN_MESICU, MAX_MESICU } from "../../cenik.js";

const MAX_FAKTURACE = 600;

export async function onRequestGet(context) {
  const { env, data } = context;
  if (!data.uzivatel) return json({ chyba: "Nejste přihlášeni." }, 401);
  const radky = await env.DB.prepare(
    "SELECT id, mesice, varianta, cena_czk, spotrebitel, souhlas_zahajeni, stav, vytvoreno " +
    "FROM objednavky WHERE uzivatel_id = ? ORDER BY id DESC LIMIT 20"
  ).bind(data.uzivatel.id).all();
  return json({ objednavky: radky.results });
}

export async function onRequestPost(context) {
  const { env, data, request } = context;
  if (!data.uzivatel) return json({ chyba: "Nejste přihlášeni." }, 401);

  let telo;
  try {
    telo = await request.json();
  } catch {
    return json({ chyba: "Neplatný požadavek." }, 400);
  }
  const mesice = Number(telo && telo.mesice);
  if (!Number.isInteger(mesice) || mesice < MIN_MESICU || mesice > MAX_MESICU) {
    return json({ chyba: `Zvolte délku předplatného ${MIN_MESICU}–${MAX_MESICU} měsíců.` }, 422);
  }
  // Prohlížeč posílá jen KLÍČ varianty (solo / standard / tym) a do
  // objednávky se uloží její název ze serveru — žádný volný text od zákazníka.
  const zvolena = variantaZ(telo.varianta);
  if (!zvolena) return json({ chyba: "Zvolte prosím variantu předplatného z ceníku." }, 422);
  if (!zvolena.objednat) {
    return json({ chyba: `Variantu ${zvolena.nazev} zatím objednat nejde — objednat můžete `
      + `${variantaZ().nazev}.` }, 422);
  }
  const varianta = zvolena.nazev;

  // Cenu určuje SERVER podle schváleného ceníku (web/cenik.json). Číslo z těla
  // požadavku je jen kontrola, že zákazník na obrazovce viděl totéž —
  // kdyby se cena ukládala z požadavku, stačilo by ji při objednávce
  // přepsat a faktura by vyšla na cizí částku.
  const poslana = telo.cena_czk !== null && telo.cena_czk !== undefined
    ? Number(telo.cena_czk) : null;
  if (poslana !== null && !Number.isFinite(poslana)) {
    return json({ chyba: "Neplatný požadavek." }, 400);
  }
  const mesicne = await cenaZaMesic(env, request, zvolena);
  if (mesicne === null) {
    return json({ chyba: "Cenu se teď nepodařilo ověřit, proto jsme objednávku nepřijali. "
      + "Zkuste to prosím za chvíli znovu.", kod: "cenik_nedostupny" }, 503);
  }
  const cena = mesice * mesicne;
  if (poslana !== null && Math.round(poslana) !== cena) {
    return json({ chyba: "Cena se mezitím změnila. Načtěte prosím stránku znovu "
      + "a objednávku zopakujte." }, 409);
  }

  const fakturace = String((telo && telo.fakturace) || "").trim();
  if (fakturace.length < 3) {
    return json({ chyba: "Vyplňte prosím fakturační údaje (název nebo jméno, adresa, IČO máte-li)." }, 422);
  }
  if (fakturace.length > MAX_FAKTURACE) {
    return json({ chyba: `Fakturační údaje jsou moc dlouhé (max ${MAX_FAKTURACE} znaků).` }, 422);
  }
  const spotrebitel = Boolean(telo && telo.spotrebitel);
  const souhlas = Boolean(telo && telo.souhlas_zahajeni);

  const otevrena = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM objednavky WHERE uzivatel_id = ? AND stav IN ('nova', 'fakturovana')"
  ).bind(data.uzivatel.id).first();
  if (otevrena && otevrena.n > 0) {
    return json({ chyba: "Máte už rozpracovanou objednávku — počkejte prosím na fakturu." }, 409);
  }

  const vlozeno = await env.DB.prepare(
    "INSERT INTO objednavky (uzivatel_id, mesice, varianta, cena_czk, fakturace, spotrebitel, " +
    "souhlas_zahajeni, souhlas_cas) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id, vytvoreno"
  ).bind(
    data.uzivatel.id, mesice, varianta, cena,
    fakturace, spotrebitel ? 1 : 0, souhlas ? 1 : 0, souhlas ? ted() : null,
  ).first();

  const emaily = await posliEmaily(env, data.uzivatel.email, {
    id: vlozeno.id, mesice, varianta, cena, fakturace, spotrebitel, souhlas,
  });
  return json({ id: vlozeno.id, stav: "nova", emaily });
}

async function posliEmaily(env, zakaznik, o) {
  // Two mails: the operator gets the order (with billing details), the
  // customer gets the confirmation in textual form. Without Resend both
  // are skipped and the caller reports it — the order itself is stored.
  if (!env.RESEND_API_KEY || !env.EMAIL_ODESILATEL) return false;
  const kontakt = env.KONTAKT_EMAIL || env.EMAIL_ODESILATEL;
  const shrnuti = `Předplatné na ${o.mesice} měsíců` + (o.varianta ? ` (${o.varianta})` : "")
    + (o.cena ? `, cena ${o.cena} Kč` : "") + `, objednávka č. ${o.id}.`;
  const souhlasText = o.spotrebitel
    ? (o.souhlas
      ? "Výslovně jste požádal(a) o zahájení placené služby před uplynutím 14denní lhůty pro odstoupení (§ 1824a odst. 3 občanského zákoníku). Odstoupíte-li v této lhůtě, uhradíte poměrnou část ceny za službu poskytnutou do odstoupení; poskytnutím služby v plném rozsahu právo na odstoupení zaniká (§ 1837 písm. a) občanského zákoníku)."
      : "Souhlas se zahájením před uplynutím 14denní lhůty jste neudělil(a) — placená služba začne " +
        "po uplynutí 14 dnů; do té doby můžete odstoupit bez sankce.")
    : "";
  const zpravy = [
    {
      to: [kontakt],
      subject: `Objednávka č. ${o.id} — ${o.mesice} měs.`,
      text: `${shrnuti}\n\nFakturační údaje:\n${o.fakturace}\n\nE-mail účtu: ${zakaznik}\n` +
            `Spotřebitel: ${o.spotrebitel ? "ano" : "ne"}; souhlas se zahájením: ${o.souhlas ? "ano" : "ne"}.\n` +
            "Fakturu vystaví firma sama; až platba přijde, řekni ARGOvi „zaplaceno“.",
    },
    {
      to: [zakaznik],
      subject: "Potvrzení objednávky předplatného",
      text: `Dobrý den,\n\ndostali jsme vaši objednávku. ${shrnuti}\n\nFakturu vám pošleme e-mailem; ` +
            "zaplacené období uvidíte v aplikaci u účtu.\n" + (souhlasText ? `\n${souhlasText}\n` : "") +
            "\nObchodní podmínky a odstoupení od smlouvy: viz odkazy v aplikaci.\n",
    },
  ];
  let ok = true;
  for (const zprava of zpravy) {
    try {
      const odpoved = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.EMAIL_ODESILATEL, ...zprava }),
      });
      ok = ok && odpoved.ok;
    } catch {
      ok = false;
    }
  }
  return ok;
}
