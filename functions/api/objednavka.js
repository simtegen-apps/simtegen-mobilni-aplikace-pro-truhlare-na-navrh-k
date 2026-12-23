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
// price list (cenik.js). What the browser sends is only checked against it,
// so an order can never be stored — and invoiced — for an amount the
// customer typed instead of the one they were shown.
//
// Money still never flows through the app: the customer gets a
// confirmation "in textual form" (the § 1824a (3) record), the operator a
// copy with the billing details. The GitHub mirror carries only the order
// number, the months and the variant name — no account, no billing data —
// and is what the firm (SimteGen) reacts to: it dispatches the Faktura
// workflow, which reads the billing details from THIS database and mails
// the invoice. The variant is the one piece of customer text in there, so
// it goes through ocistiVariantu(): an issue body is Markdown, and nobody
// at the firm should be reading links, images or extra "instructions" a
// customer wrote into it.
//
// GET → the signed-in customer's own orders.

import { json, ted } from "../../spolecne.js";
import { CENIK, cenaZa, variantaZ, MIN_MESICU, MAX_MESICU } from "../../cenik.js";

const MAX_FAKTURACE = 600;
const MAX_VARIANTA = 80;

// `varianta` je krátký název varianty předplatného, ale přichází z prohlížeče
// jako volný text — a končí v těle GitHub issue, které si firma otevře jako
// Markdown. Neošetřený by tam zákazník propašoval odkaz, obrázek z cizího
// serveru, @zmínku, #křížový odkaz na jiné issue nebo zalomení řádku, kterým
// by dopsal vlastní „pokyn“ pod naši větu a snažil se tak zařídit, aby člověk
// ve firmě vystavil fakturu jinak, než má.
//
// Proto síto, ne escapování: projdou jen písmena, číslice, mezera a pár
// oddělovačů. Odpadne tím i to, co není vidět — značky pro směr psaní
// a nulové mezery (jsou to formátovací znaky, ne písmena). Víc než název
// varianty tohle pole nikdy nést nemá.
const VARIANTA_ZAKAZANE = /[^\p{L}\p{N} .,\-_\/]/gu;

function ocistiVariantu(text) {
  return String(text ?? "")
    .replace(VARIANTA_ZAKAZANE, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_VARIANTA);
}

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
  // Se schváleným ceníkem posílá prohlížeč jen KLÍČ varianty (solo /
  // standard / tym) a do objednávky se uloží její název z ceníku — žádný
  // volný text od zákazníka. Bez ceníku zůstává původní volný popis.
  const klic = telo ? telo.varianta : undefined;
  let varianta;
  if (CENIK) {
    const zCeniku = variantaZ(klic);
    if (!zCeniku) return json({ chyba: "Zvolte prosím variantu předplatného z ceníku." }, 422);
    if (!zCeniku.objednat) {
      return json({ chyba: `Variantu ${zCeniku.nazev} zatím objednat nejde — objednat můžete `
        + `${variantaZ().nazev}.` }, 422);
    }
    varianta = zCeniku.nazev;
  } else {
    varianta = ocistiVariantu(klic);
  }

  // Cenu určuje SERVER podle schváleného ceníku (cenik.js). Číslo z těla
  // požadavku je jen kontrola, že zákazník na obrazovce viděl totéž —
  // kdyby se cena ukládala z požadavku, stačilo by ji při objednávce
  // přepsat a faktura by vyšla na cizí částku.
  const cena = cenaZa(mesice, klic);
  // Se schváleným ceníkem musí cena vyjít vždy: objednávka bez ní by šla
  // na fakturu „podle domluvy“ a o částce by rozhodoval někdo jiný než ceník.
  // Neznámá varianta a necelý počet měsíců se odmítly výš; tohle je pojistka
  // pro případ, že se ty kontroly jednou rozejdou s cenaZa().
  if (CENIK && cena === null) {
    return json({ chyba: "Zvolte prosím variantu a délku předplatného z ceníku." }, 422);
  }
  const poslana = telo && telo.cena_czk !== null && telo.cena_czk !== undefined
    ? Number(telo.cena_czk) : null;
  if (poslana !== null && !Number.isFinite(poslana)) {
    return json({ chyba: "Neplatný požadavek." }, 400);
  }
  if (cena === null && poslana !== null) {
    return json({ chyba: "Ceník zatím není zveřejněný — celkovou cenu vám potvrdíme "
      + "e-mailem dřív, než vystavíme fakturu." }, 422);
  }
  if (cena !== null && poslana !== null && Math.round(poslana) !== cena) {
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
    data.uzivatel.id, mesice, varianta || null, cena,
    fakturace, spotrebitel ? 1 : 0, souhlas ? 1 : 0, souhlas ? ted() : null,
  ).first();

  const cislo = await zrcadliDoIssue(env, vlozeno.id, mesice, varianta);
  if (cislo) {
    await env.DB.prepare(
      "UPDATE objednavky SET issue_cislo = ? WHERE uzivatel_id = ? AND id = ?"
    ).bind(cislo, data.uzivatel.id, vlozeno.id).run();
  }
  const emaily = await posliEmaily(env, data.uzivatel.email, {
    id: vlozeno.id, mesice, varianta, cena, fakturace, spotrebitel, souhlas,
  });
  return json({ id: vlozeno.id, stav: "nova", zrcadlo: Boolean(cislo), emaily });
}

async function zrcadliDoIssue(env, id, mesice, varianta) {
  if (!env.GITHUB_ISSUES_TOKEN || !env.GITHUB_REPO) return null;
  // Síto znovu, i když vstup prošel ocistiVariantu už při přijetí: tohle je
  // místo, kde text opouští náš systém, a nesmí záviset na tom, že si ho
  // volající pohlídal. Číslo objednávky a počet měsíců jsou celá čísla.
  const popis = ocistiVariantu(varianta);
  const mesicu = Math.round(Number(mesice)) || 0;
  try {
    const odpoved = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_ISSUES_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "simtegen-objednavka",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: `Objednávka #${id}`,
        body: `Předplatné na ${mesicu} měs.${popis ? ` (${popis})` : ""}. ` +
              "Fakturační údaje jsou v databázi produktu; fakturu vystaví firma (workflow Faktura).",
        labels: ["objednavka"],
      }),
    });
    if (!odpoved.ok) return null;
    const issue = await odpoved.json();
    return issue.number || null;
  } catch {
    return null;
  }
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
