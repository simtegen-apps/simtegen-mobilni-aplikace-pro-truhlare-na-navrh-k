// Subscription state, read-only from the app's point of view.
//
// Money never flows through a product: the owner invoices the customer,
// sees the payment in the bank and marks it with the "Predplatne" workflow,
// which writes plati_do into the predplatne table. This module only answers
// "is this account paid up?" — three states, nothing else to get wrong:
//
//   zkusebni  — no paid period, account younger than ZKUSEBNI_DNI
//   aktivni   — plati_do lies in the future
//   vyprselo  — neither
//
// Lives OUTSIDE functions/ like spolecne.js: everything under functions/ is
// a route candidate.

import { json, ted } from "./spolecne.js";

// Schválená zkušební doba (build 10). Účtům, které vznikly ještě za 30denní
// zkušební doby, ji dorovnává migrace 0010_zkusebni_prechod.sql.
export const ZKUSEBNI_DNI = 14;

function dni(sekundy) {
  return Math.max(0, Math.ceil(sekundy / 86400));
}

export async function stavPredplatneho(env, uzivatel) {
  const radek = await env.DB.prepare(
    "SELECT u.vytvoreno, p.plati_do FROM uzivatele u " +
    "LEFT JOIN predplatne p ON p.uzivatel_id = u.id WHERE u.id = ?"
  ).bind(uzivatel.id).first();
  if (!radek) return { stav: "vyprselo", plati_do: null, dni_zbyva: 0 };

  const nyni = ted();
  const zkusebniDo = radek.vytvoreno + ZKUSEBNI_DNI * 86400;
  if (radek.plati_do && radek.plati_do > nyni) {
    return { stav: "aktivni", plati_do: radek.plati_do, dni_zbyva: dni(radek.plati_do - nyni) };
  }
  if (zkusebniDo > nyni) {
    return { stav: "zkusebni", plati_do: zkusebniDo, dni_zbyva: dni(zkusebniDo - nyni) };
  }
  // Vypršelo: plati_do nese jen konec ZAPLACENÉHO období. Ochranná lhůta
  // šablony (functions/api/_middleware.js, ochrannaLhuta) ji počítá nad
  // plati_do a jako důvod jí stačí nezaplacená objednávka. S koncem zkušební
  // doby by nový účet objednal poslední den zkoušky, nezaplatil a dostal
  // 17 dní placené funkce navíc — s každým novým e-mailem znovu. Účet, který
  // nikdy nezaplatil, proto vrací plati_do: null a lhůtu nedostane.
  // Konec zkoušky zůstává v zkusebni_do — podle něj šablona pozná období,
  // na jehož konec se ptá „proč nepokračujete“ (functions/api/odchod.js).
  const placeny = radek.plati_do && await uzZaplatil(env, uzivatel.id);
  if (placeny) return { stav: "vyprselo", plati_do: radek.plati_do, dni_zbyva: 0 };
  return { stav: "vyprselo", plati_do: null, zkusebni_do: zkusebniDo, dni_zbyva: 0 };
}

// Zaplatil účet aspoň jedno období? Faktura označená jako zaplacená
// (workflow Platba) nebo ověřený nákup z Google Play. Zápis do tabulky
// predplatne sám nestačí: migrace 0010 a prodloužení zkušební doby do ní
// píšou i konec zkoušky. Chybějící tabulka nebo chyba dotazu = nezaplatil,
// ať se lhůta nikdy nedá omylem.
async function uzZaplatil(env, uzivatelId) {
  try {
    const faktura = await env.DB.prepare(
      "SELECT 1 AS ano FROM objednavky WHERE uzivatel_id = ? AND stav = 'zaplacena' LIMIT 1"
    ).bind(uzivatelId).first();
    if (faktura) return true;
  } catch {
    // Bez tabulky objednávek: zkusí se Google Play.
  }
  try {
    const play = await env.DB.prepare(
      "SELECT 1 AS ano FROM play_nakupy WHERE uzivatel_id = ? AND plati_do > 0 LIMIT 1"
    ).bind(uzivatelId).first();
    return Boolean(play);
  } catch {
    return false;
  }
}

// For PRODUCT routes only — never for account, export, deletion or login:
// the customer's rights do not expire with the subscription. Returns the
// Response to send (402) or null to carry on. Usage at the top of a handler:
//
//   const stop = vyzadujPredplatne(context); if (stop) return stop;
export function vyzadujPredplatne(context) {
  const p = context.data.predplatne;
  if (p && p.stav !== "vyprselo") return null;
  return json({ chyba: "Předplatné vypršelo.", predplatne: p || null }, 402);
}
