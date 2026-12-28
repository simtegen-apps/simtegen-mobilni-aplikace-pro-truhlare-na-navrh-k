// Varianty předplatného a jejich cena NA SERVERU.
//
// Žije mimo functions/, stejně jako spolecne.js a predplatne.js: všechno
// pod functions/ je kandidát na routu.
//
// Cena je jen na jednom místě: web/cenik.json, který píše SimteGen podle
// ceny schválené majitelem. Tady žádná částka není. Spolu s ceníkem
// přepisuje SimteGen i řádek window.CENIK ve web/index.html (zobrazení);
// kdyby se rozešly, objednávka skončí hláškou o změně ceny — raději
// hlasitě, než tiše fakturovat něco jiného, než zákazník viděl.
//
// `objednat`: objednat jde jen varianta s definovaným obsahem (Standard).
// Sólo a Tým v této verzi odemykají totéž co Standard — prodávat stejné
// plnění za tři ceny by bylo klamavé, takže je server zná, ale odmítne,
// dokud majitel neurčí, čím se liší. `polozka` je id položky v ceníku.
const VARIANTY = {
  solo: { nazev: "SimteGen Kusovník – Sólo", objednat: false },
  standard: { nazev: "SimteGen Kusovník – Standard", objednat: true, polozka: "doporuceni" },
  tym: { nazev: "SimteGen Kusovník – Tým", objednat: false },
};

const VYCHOZI_VARIANTA = "standard";

export const MIN_MESICU = 1;
export const MAX_MESICU = 24;

/** Varianta podle klíče (solo / standard / tym), bez klíče výchozí; jinak null. */
export function variantaZ(klic) {
  const k = klic === undefined || klic === null || klic === "" ? VYCHOZI_VARIANTA : String(klic);
  return Object.prototype.hasOwnProperty.call(VARIANTY, k) ? VARIANTY[k] : null;
}

/**
 * Měsíční cena varianty v celých Kč z /cenik.json. Null, když ceník nejde
 * načíst nebo v něm použitelná měsíční cena není — volající pak objednávku
 * odmítne, náhradní částka neexistuje.
 */
export async function cenaZaMesic(env, request, varianta) {
  try {
    const odpoved = await env.ASSETS.fetch(new URL("/cenik.json", request.url));
    if (!odpoved.ok) return null;
    const polozka = (await odpoved.json()).polozky.find((p) => p?.id === varianta.polozka);
    if (polozka.mesicu !== undefined && polozka.mesicu !== 1) return null;
    const cena = Number(polozka.ceny.CZK);
    return Number.isInteger(cena) && cena > 0 ? cena : null;
  } catch {
    return null;
  }
}
