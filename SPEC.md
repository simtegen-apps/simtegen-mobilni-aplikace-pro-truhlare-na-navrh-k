# Specifikace — build 21

Jen údržba hotového produktu, žádné nové funkce. Kontrola šablony hlásí jediný nález: v ručním testu zkouska_predplatneho.mjs na řádku 80 je dynamický import() a cestu k souboru skládá z proměnné. Kontrola ho proto nepřečte a nemůže ověřit, že test přibaluje jen soubory vlastního repozitáře. Pomocnou funkci `modul` nahradíme šesti statickými importy s pevnými relativními cestami. Chování aplikace, data, texty, API ani manifest se nemění.

## Placená hodnota (proč přijde druhý nákup)
Beze změny: truhlář platí předplatné za nástroj, kde kuchyň nakreslí u zákazníka v tabletu a z výkresu dostane kusovník pro nářezové centrum. Vrací se s každou další zakázkou, protože na uložených zakázkách a standardech dál staví. Tahle oprava jen udrží produkt v souladu s kontrolami, aby šel dál nasazovat.

## Design (obrazovky, navigace, stavy)
Beze změny. Oprava se týká jen ručního testu v kořeni repozitáře (zkouska_predplatneho.mjs). Ten se nenasazuje a zákazník ho neuvidí. Obrazovky, navigace, barva produktu, stavy obrazovek a texty v obou jazycích zůstávají, jak jsou. Do web/, DESIGN.md, styl.css ani simtegen.js se nesahá.

## Plán
1. V souboru zkouska_predplatneho.mjs smazat řádky 15–16 (`pathToFileURL` z node:url a `resolve` z node:path) a pomocnou funkci na řádku 80 (`const modul = (cesta) => import(...)`).
2. Nahoru, pod import z ./predplatne.js, přidat statické importy s doslovnými relativními cestami: `import * as apiZakazky from "./functions/api/zakazky.js";`, `import * as apiZakazka from "./functions/api/zakazky/[id].js";`, `import * as apiKusovnik from "./functions/api/kusovnik.js";`, `import * as apiStandard from "./functions/api/standard.js";`, `import * as apiExport from "./functions/api/ucet/export.js";`, `import * as apiJa from "./functions/api/ja.js";`. Všech šest souborů existuje a exportuje použité handlery (onRequestPost, onRequestPut, onRequestGet).
3. V poli `routy` nahradit druhou položku (cestu k souboru jako text) odpovídajícím modulem: apiZakazky, apiZakazka, apiKusovnik, apiStandard. Ve smyčce změnit destrukturaci na `[nazev, modul, funkce, ...]` a handler brát jako `const handler = modul[funkce];`. Kontrola, že export existuje, zůstává uvnitř try/catch.
4. V sekci 3 nahradit `await modul("functions/api/ucet/export.js")` za `apiExport` a `await modul("functions/api/ja.js")` za `apiJa`. Volání handlerů, kontroly i výpisy OK/CHYBA zůstávají stejné.
5. Spustit `python3 kontrola_manifestu.py` a ověřit, že nález zmizel a žádný nový nepřibyl. Pak `node zkouska_predplatneho.mjs`: všechny kroky musí být OK a test musí skončit s návratovým kódem 0.
6. Commit „build 18: oprava nálezu kontroly — statické importy ve zkousce_predplatneho.mjs“. Nic jiného se v repozitáři nemění: produktový kód, web/, data-manifest.json, migrace, SPEC.md ani .github/ zůstávají, jak jsou. Infrastrukturu šablony obnovuje stavba.

## Soubory
- zkouska_predplatneho.mjs

## Rizika
1. Statický import načte všech šest modulů hned při startu. Kdyby některý modul nešel načíst, test teď spadne celý hned na začátku. Dřív by selhal jen jeden krok a zbytek doběhl. Pořád je to selhání s nenulovým kódem, takže chybu nikdo nepřehlédne, a dnes se všechny moduly načtou.
2. V cestě `./functions/api/zakazky/[id].js` jsou hranaté závorky. Pro import přes relativní cestu v Node to není speciální znak, nic se escapovat nemusí. Stávající test ten soubor už načítá přes file URL.
3. Nově obnovenou bezpečnostní kontrolu, která nález hlásí, v pracovní kopii ještě nemáme (doplní ji stavba). Statické importy z relativních cest vlastního repa jsou ale přesně ten tvar, který současná kontrola v bezpecnostni_kontrola.py umí číst (regulární výraz _IMPORT pro `from "./…"`). Stejný tvar používá i zkouska_rozpadu.mjs.

## Jak ověřit
Na počítači v kořeni repa spustit `python3 kontrola_manifestu.py`: řádek „bezpečnost: zkouska_predplatneho.mjs:80: import — cesta z proměnné…“ se už nesmí objevit a nesmí přibýt žádný jiný nález. Pak spustit `node zkouska_predplatneho.mjs` (Node 22+): všechny řádky musí začínat OK a na konci musí být „Všechno sedí.“ s kódem 0. Zvlášť zkontrolovat čtyři produktové routy, které musí vrátit 402, a dva řádky pro /api/ucet/export a /api/ja, které musí vrátit 200. Na telefonu žádná změna být nesmí: otevřít produkt, přihlásit se, otevřít zakázku a vygenerovat kusovník. Musí to fungovat stejně jako před opravou.

## Akceptační scénáře (CI je spustí proti API)
- Truhlář s vypršeným předplatným — zkusí uložit zakázku nebo vygenerovat kusovník — dostane 402 „Předplatné vypršelo.“, ale /api/ucet/export mu dál vrátí 200 se svými daty.
- Nový truhlář ve zkušebním období — založí zakázku s kuchyní a vygeneruje kusovník — vidí v kusovníku desky a police s rozměry pro nářezové centrum stejně jako před opravou.
- Účet B — vyžádá si seznam zakázek a kusovník podle id zakázky účtu A — neuvidí zakázky ani kusovníky účtu A (dostane prázdný seznam nebo 404).
- Správce SimteGenu — spustí python3 kontrola_manifestu.py — nevidí nález bezpečnosti ke zkouska_predplatneho.mjs ani žádný jiný.

## Odchylky od schválené specifikace (build 21, k výslovnému potvrzení majitelem)
Specifikace slibovala změnu jen ve zkouska_predplatneho.mjs. Kola recenze v buildu 21 vrátila chyby, které zákazníkům bránily v práci, a bezpečnostní díru, proto se změnilo i tohle:

1. **Ukládání zakázky (web/index.html).** Skříňky a okna mizely: po automatickém uložení se zakázka v paměti vyměnila a panel zapisoval do staré kopie stěny. Teď se zapisuje vždy do aktuální stěny, ukládá se jedno po druhém a odpověď serveru nepřepíše novější změnu.
2. **Lišta s hlavní akcí (web/index.html).** Na telefonu ji zakrývalo spodní menu, teď stojí nad ním. Na tabletu a notebooku je zarovnaná se sloupcem obsahu. Hláška dole nezakryje lištu.
3. **Panely (web/index.html, web/texty.js).** Mají tlačítko „Zavřít bez uložení“ (anglicky „Close without saving“). Stránka pod otevřeným panelem nejde ovládat. Tlačítko zpět panel zavře.
4. **Prázdný seznam zakázek.** Jediné černé tlačítko je „Nová zakázka“ v prázdném stavu, spodní lišta se tam neukazuje. Názvy v seznamech se zalamují, neusekávají.
5. **Zakázka se špatným číslem.** Místo „Neplatný požadavek.“ hláška „Zakázku jsme nenašli — vraťte se na seznam zakázek.“ (nový text v obou jazycích).
6. **Délka zkušební doby na úvodu.** Úvod ukazuje vždy 14 dní, tedy tolik, kolik účet opravdu dostane (predplatne.js, data-manifest.json). Dřív ji přebíral z web/cenik.json, kde je 30. web/cenik.json zapisuje SimteGen. Majitel prosím rozhodne, jestli platí 14, nebo 30 dní, a podle toho se srovná ceník, nebo predplatne.js s manifestem.
7. **Ochranná lhůta jen pro platící (predplatne.js, bezpečnost).** Lhůta šablony (functions/api/_middleware.js, ochrannaLhuta) dávala 17 dní placené funkce i účtu, který jen objednal a nikdy nezaplatil. Po vypršení teď stavPredplatneho vrací plati_do jen účtu, který už zaplatil (objednávka 'zaplacena' nebo nákup z Google Play). Jinak vrací null a lhůta se nedá. Daň za to: kdo si poprvé objedná až v poslední den zkoušky, nemá přístup do zaplacení. Totéž je potřeba opravit v šabloně: oprava přímo v _middleware.js se při obnově šablony přepíše.
8. **Cena objednávky jen ze serveru (functions/api/objednavka.js, uat/scenare.json, bezpečnost).** Kontrola ceny v šabloně (_middleware.js, objednavkaCena) pustí dál neznámou variantu, chybějící i necelý počet měsíců. Produktový handler takovou objednávku odmítne (422) a cenu vždy počítá z cenik.js. Cenu od klienta jen porovná a nikdy ji neuloží. Nově odmítne i objednávku, pro kterou ceník cenu nespočítá. Akceptační scénář to ověřuje proti API: neznámá varianta, 1,5 měsíce, chybějící měsíce i 12 měsíců za 1 Kč neprojdou a žádná objednávka s cenou 1 Kč nevznikne.

_Schvaluje se přes ARGA (simtegen_approve_spec) nebo na mini PC._