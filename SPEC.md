# Specifikace — build 25

Do hotového Kusovníku přibude jedna statická dvojjazyčná stránka web/kontakt.html s názvem „Kontakt a nahlášení obsahu“. Na ní bude kontaktní e-mail SimteGen support@simtegen.com, jazyky komunikace čeština a angličtina a formulář „Nahlásit nezákonný obsah“ s poli odkaz nebo ID záznamu, zdůvodnění, jméno, e-mail a prohlášení o dobré víře. Formulář připraví vyplněný e-mail na kontaktní adresu v poště oznamovatele. Server nic nepřijímá a nic neukládá. Odkaz na stránku přibude do patičky úvodu a Účtu (Účet je v této aplikaci Nastavení). Manifest, zásady, účty, platby ani API se nemění.

## Placená hodnota (proč přijde druhý nákup)
Beze změny: truhlář platí předplatné za nástroj, kde kuchyň nakreslí u zákazníka v tabletu a z výkresu dostane kusovník pro nářezové centrum. Vrací se s každou další zakázkou, protože staví na uložených zakázkách a na standardu své dílny. Tahle změna jen doplní kontaktní místo a cestu k nahlášení obsahu, které podnět právníka požaduje, aby produkt mohl dál běžet.

## Design (obrazovky, navigace, stavy)
Barva produktu se nemění: jedlová zelená #2f6b43, v tmavém režimu #4fa36b. Na papíře #f6f4ef má kontrast asi 6,3:1. Drží dílenský tón, je čitelná jako text a nepere se s černým inkoustem výkresu. Barva se použije jen na odkazy, nikdy jako plocha nebo hlavní tlačítko.

Obrazovky:
1) Stávající obrazovky (Zakázky – nástroj s výkresem stěny, Zakázka, Stěna, Náhled, Kusovník, Standard, Účet, Úvod) se nemění. Jediná změna je v patičce na Úvodu a v Účtu. Do řádku drobných odkazů přibude za „Odstoupení“ odkaz „Kontakt a nahlášení obsahu“ (anglicky „Contact and content reports“). Účet je v této aplikaci Nastavení, takže odkaz bude v Nastavení i v patičce webu. Spodní menu zůstává se třemi položkami (Zakázky, Standard, Účet) plus Nahlásit chybu.

2) NOVÁ stránka web/kontakt.html, typ PŘEHLED se dvěma sekcemi. Hlavní akce: tlačítko „Připravit e-mail s oznámením“, jediné černé tlačítko na stránce.
– Hlavička: šipka Zpět na / a titulek „Kontakt a nahlášení obsahu“. Vpravo `.nahlasit-chybu`, protože CI vyžaduje, aby bylo na telefonu vidět.
– Sekce „Kontakt“ se třemi řádky dat bez odstavce: e-mail support@simtegen.com jako odkaz mailto:, „Jazyky: čeština, angličtina“ a provozovatel SimteGen, s.r.o.
– Sekce „Nahlásit nezákonný obsah“ je `<form data-formular>` s poli `.pole` a `<label>` nad vstupem:
  • „Odkaz nebo ID záznamu“ (text, required, maxlength 300),
  • „Proč je obsah nezákonný“ (textarea, required, minlength 20, maxlength 1500),
  • „Vaše jméno“ (required, autocomplete=name),
  • „Váš e-mail“ (type=email, required),
  • zaškrtávátko `.volba` „Prohlašuji v dobré víře, že údaje jsou přesné a úplné.“ (required).
  Chyby se ukazují pod polem až po opuštění pole (SimteGen.formular), vyplněný text při chybě nezmizí.
– Vysvětlující text: nejvýš jedna věta pod formulářem, například „Oznámení odešlete e-mailem ze své pošty.“ Celá stránka má pod 50 slov vysvětlování.
Kudy se ke stránce dostanou různí lidé:
– Nepřihlášený: Úvod → patička → odkaz (1 klepnutí).
– Přihlášený: menu Účet → patička → odkaz (2 klepnutí).
– Ukázkový účet bez přihlášení: Vyzkoušet ukázku → Účet → patička → odkaz. Formulář tam funguje celý, protože nepotřebuje žádná data účtu ani předplatné.

Rozložení:
– Telefon: jeden sloupec, tlačítko „Připravit e-mail s oznámením“ v liště dole v dosahu palce.
– Tablet (od 768 px) a notebook: mřížka `.mrizka`. Vlevo užší sloupec s5 se sekcí Kontakt, vpravo s7 s formulářem. Tlačítko je pod formulářem a zarovnané s ním. Formulář nikdy není širší než sloupec, takže se stránka nechová jako roztažený telefon.

Stavy stránky kontakt.html:
– Načítání: stránka je statická a vykreslí se hned. Texty přeloží simtegen.js z texty.js podle volby jazyka, kostra není potřeba.
– Prázdný stav = výchozí prázdný formulář s popisky. Žádná data se nenačítají, takže prázdný seznam nemůže nastat.
– Chyba: neplatné pole se ukáže pod polem a kurzor skočí na první chybné pole. Pokud se pošta neotevře (notebook bez poštovního programu), stav úspěchu nabídne náhradní cestu: text oznámení v poli jen pro čtení, vedlejší tlačítko „Zkopírovat text“ a adresu support@simtegen.com. Když selže schránka, text se jen označí.
– Úspěch: formulář se nahradí blokem „Oznámení je připravené ve vaší poště. Odešlete ho tam.“ s tlačítky „Zkopírovat text“ (vedlejší) a „Nové oznámení“ (vedlejší). Nikde se nepíše „přijato“, protože aplikace přijetí nevidí.

## Plán
1. web/texty.js: přidat klíče v obou jazycích (cs i en, stejné {proměnné}):
   • paticka.kontakt „Kontakt a nahlášení obsahu“ / „Contact and content reports“,
   • kontakt.titulek, kontakt.sekce_kontakt, kontakt.jazyky („Jazyky: čeština, angličtina“ / „Languages: Czech, English“), kontakt.provozovatel,
   • kontakt.sekce_nahlasit „Nahlásit nezákonný obsah“ / „Report illegal content“,
   • kontakt.odkaz, kontakt.duvod, kontakt.jmeno, kontakt.email, kontakt.dobra_vira, kontakt.veta, kontakt.pripravit „Připravit e-mail s oznámením“ / „Prepare the report e-mail“, kontakt.pripraveno, kontakt.zkopirovat „Zkopírovat text“ / „Copy the text“, kontakt.zkopirovano, kontakt.nove „Nové oznámení“ / „New report“,
   • kontakt.predmet (předmět e-mailu „Oznámení nezákonného obsahu – Kusovník“ / „Illegal content report – Kusovník“) a popisky řádků těla e-mailu.
2. Nový soubor web/kontakt.html (otevírá ho odkaz z patičky). Hlavička jako ostatní stránky: viewport, application-name, theme-color, styl.css, produkt.css, simtegen.js, texty.js a kontakt.js. Obsah má data-t atributy, kostra je hlavička a `main.obsah`, uvnitř `.mrizka` se sekcí Kontakt (s5) a formulářem (s7), plus `.nahlasit-chybu` v hlavičce. E-mail support@simtegen.com se do stránky přepíše doslova z data-manifest.json (kontakt_email) a vedle něj je komentář s odkazem na tento zdroj. Žádné barvy v HTML a žádný inline skript.
3. Nový soubor web/kontakt.js (načítá ho kontakt.html). Funkce:
   • SimteGen.formular(form) pro kontrolu polí,
   • při platném odeslání sestaví prostý text oznámení: odkaz/ID, zdůvodnění, jméno, e-mail, věta o dobré víře, datum přes SimteGen.datum, popisky v jazyce stránky,
   • otevře `location.href = "mailto:support@simtegen.com?subject=…&body=…"` (encodeURIComponent; tělo pod 2000 znaků díky maxlength polí),
   • přepne na stav úspěchu s textem v poli jen pro čtení a tlačítky „Zkopírovat text“ (navigator.clipboard, když selže, označí text) a „Nové oznámení“, které vyčistí formulář,
   • nic neposílá na /api, nic neukládá do localStorage ani cookies, nepoužívá confirm/alert.
4. web/index.html, funkce paticka(): v české i anglické větvi přidat za „Odstoupení“ odkaz `<a href="kontakt.html">` s textem paticka.kontakt. Řádek s nápovědou se nemění (hlídá ho vykresli_napovedu.py). Jinde se index.html nemění; volání POST /api/navsteva, přihlašovací formulář, prázdný stav i ukázková data zůstávají.
5. Nic se nemění v data-manifest.json, migracích, zásadách, functions/, play/ukazka.json ani .github/. Nevzniká žádná tabulka ani uložené pole, žádné volání ven a žádná cookie.
6. SPEC.md přepsat na „Specifikace — build 22“ (číslo podle aktuální stavby) a stejně upravit README. Projít celý text a opravit zbytky jiných buildů, například „build 18“ v kroku 6 staré specifikace.
7. Spustit python3 kontrola_jazyku.py, kontrola_manifestu.py a vizualni_kontrola.py. Kontrolovat: žádná čeština na kontakt.html?jazyk=en, jedno černé tlačítko, cíle aspoň 44 px, žádné vodorovné posouvání na 360–1440 px, Tab s viditelným fokusem.

## Soubory
- web/kontakt.html (nová; otevírá ji odkaz „Kontakt a nahlášení obsahu“ z patičky úvodu a Účtu)
- web/kontakt.js (nový; načítá ho web/kontakt.html)
- web/index.html (jen funkce paticka(): jeden odkaz v obou jazycích)
- web/texty.js (nové klíče cs + en)
- SPEC.md
- README.md

## Rizika
1. E-mail je na stránce zapsaný doslova. Když se kontakt_email v data-manifest.json změní, stránka ho sama nepřevezme. Zmírnění: komentář u adresy odkazuje na manifest. Automatickou kontrolu by šlo přidat jen do generátorů nebo CI, a na ty se nesahá.
2. mailto: závisí na zařízení. Na notebooku bez poštovního programu se nic neotevře. Proto je ve stavu úspěchu vždy vidět text oznámení, tlačítko „Zkopírovat text“ a adresa.
3. Podnět chtěl, aby oznámení odeslala aplikace a oznamovateli poslala potvrzení e-mailem. To se nestaví (viz vynechano). Formální soulad s DSA (potvrzení přijetí bez zbytečného odkladu) tak závisí na tom, že někdo na support@simtegen.com odpoví ručně.
4. Patička má o jeden odkaz víc. Na 360 px se řádek drobných odkazů zalomí. vizualni_kontrola musí potvrdit, že nic nevyčnívá.
5. Obsah zákazníků je soukromý a nikde se veřejně nezobrazuje, takže třetí strana má málo co nahlásit. Formulář bude používán zřídka. Je to povinnost, ne zdroj tržeb.

## Jak ověřit
Telefon, odhlášený: otevřít kusovnik.simtegen.com, dole v patičce klepnout na „Kontakt a nahlášení obsahu“. Musí být vidět support@simtegen.com a „Jazyky: čeština, angličtina“. Klepnout na „Připravit e-mail s oznámením“ s prázdným formulářem: pod poli se objeví chyby a nic se neotevře. Vyplnit odkaz „ID zakázky 123“, zdůvodnění, jméno, e-mail a zaškrtnout prohlášení, pak znovu klepnout. Otevře se pošta s adresátem support@simtegen.com, předmětem „Oznámení nezákonného obsahu – Kusovník“ a všemi pěti údaji v těle. Stránka ukáže „Oznámení je připravené ve vaší poště.“ a „Zkopírovat text“.
Přihlášený: menu Účet → patička → stejný odkaz.
Notebook: stránka má dva sloupce (Kontakt vlevo, formulář vpravo). Bez poštovního programu tlačítko „Zkopírovat text“ zkopíruje oznámení.
Anglicky (přepínač jazyka v Účtu nebo ?jazyk=en): všechny texty a tělo e-mailu jsou anglicky.
Ve vývojářských nástrojích nesmí při odeslání odejít žádný požadavek na /api.

## Akceptační scénáře (CI je spustí proti API)
- Nepřihlášený návštěvník — klepne na úvodu v patičce na „Kontakt a nahlášení obsahu“ — vidí e-mail support@simtegen.com, jazyky čeština a angličtina a formulář „Nahlásit nezákonný obsah“.
- Oznamovatel — odešle formulář bez zaškrtnutého prohlášení o dobré víře nebo s neplatným e-mailem — vidí chybu pod daným polem a vyplněný text mu zůstane.
- Oznamovatel — vyplní odkaz nebo ID, zdůvodnění, jméno, e-mail, potvrdí prohlášení a klepne na „Připravit e-mail s oznámením“ — vidí ve své poště e-mail na support@simtegen.com se všemi údaji a na stránce stav „Oznámení je připravené ve vaší poště“ s tlačítkem „Zkopírovat text“, a žádný požadavek na /api neodejde.
- Přihlášený truhlář ve zkušebním období — otevře Účet a v patičce odkaz na kontakt, pak se vrátí a vygeneruje kusovník své zakázky — vidí kontaktní stránku a kusovník s deskami a policemi stejně jako před změnou.
- Účet B — vyžádá si seznam zakázek a kusovník podle id zakázky účtu A — neuvidí zakázky ani kusovníky účtu A (prázdný seznam nebo 404) a kontaktní stránka mu žádná data jiného účtu neukáže.

## Odchylky od schválené specifikace (build 25, drobné)
1. **Cesta zpět.** Stránka má menu jako Nápověda: „Zpět do aplikace“, „Kontakt“ a „Nahlásit chybu“. Bez menu by na tabletu a notebooku nebylo vidět „Nahlásit chybu“ (styl.css ho z hlavičky na širších obrazovkách schovává). Na telefonu je „Zpět do aplikace“ ve spodním menu, proto hlavička nemá ještě druhou šipku zpět.
2. **Řádky kontaktu** jsou popisek a hodnota (Jazyky → čeština, angličtina), ne jedna věta „Jazyky: čeština, angličtina“. Klíče: kontakt.jazyky_stitek a kontakt.jazyky, podobně e-mail a provozovatel.
3. **Bez meta theme-color** v kontakt.html: barva zapsaná v HTML je proti DESIGN.md (CI).
4. **Adresa ve dvou souborech:** support@simtegen.com je doslova v kontakt.html i kontakt.js (komentář v obou odkazuje na kontakt_email v manifestu).
5. **Navíc podle pravidel stavby:** téma v napoveda.json (česky i anglicky), odstavec v README.md a scénář v uat/scenare.json (stránka /kontakt je veřejná, obsahuje e-mail, jazyky a formulář; kontakt.js nevolá /api, neukládá do localStorage ani cookies).
6. **Délka e-mailu:** tělo může mít s 1500 znaky zdůvodnění přes 2000 znaků. Kdyby ho některý poštovní program zkrátil, celý text je ve stavu úspěchu ke zkopírování.

## Výhrady právníka k recenzi buildu 25 — vráceno majiteli a šabloně
**Stav po třetím kole (stejné výhrady potřetí):** stavba je neodstraní. Bod 1 mi po minulém kole přepsal zápis SimteGenu zpět na 30. Body 2 a 4 vycházejí z automaticky vytažených „faktů“, které kódu neodpovídají (viz níž). Body 3, 5 a 6 jsou v souborech šablony a firmy. Další kolo recenze se stejným podkladem skončí stejně. **Majitel rozhodl:** chybných je 30 dní v ceníku, platí 14 dní (bod 1 je opravený). Body 3–6 zůstávají šabloně.

Žádná z výhrad se netýká stránky Kontakt a nahlášení obsahu. K bodu 2 přibyl test. Body 3–6 míří na soubory, které stavitel podle pravidel stavby neupravuje: právní texty generované ze šablony, `pravni_vydani` (zapisuje firma) a popisy v manifestu, tedy zásady. Ty vracím majiteli a šabloně. Ke každé výhradě je níž stav ověřený v kódu.

1. **Zkušební doba 30 dní ve `web/cenik.json`** — OPRAVENO NA POKYN MAJITELE (výhrada majitele: „Opravit nesoulad zkušební doby, 30 dní v web/cenik.json proti kódu a ostatním podkladům“). `zkusebni_dni` je 14, stejně jako `predplatne.js`, `web/index.html`, manifest, podmínky a záznam v Google Play. Ceny se nemění. **SimteGen:** nastavte 14 i ve zdroji, ze kterého `web/cenik.json` zapisujete, jinak ho další zápis vrátí na 30. Předchozí stav, ponechaný pro přehled: rozpor platil a stavba ho bez rozhodnutí majitele opravit nemohla. V minulém kole jsem `zkusebni_dni` nastavil na 14, ale SimteGen soubor po mém běhu přepsal zpět na 30 (`web/cenik.json` zapisuje SimteGen ze schváleného ceníku). Další ruční změna by dopadla stejně. Kód (`predplatne.js`), manifest, podmínky, úvod a Google Play dávají 14 dní. Žádná obrazovka hodnotu z ceníku neukazuje (úvod ji záměrně nepřebírá), ale veřejný `/cenik.json` tvrdí 30. Podle poučení firmy je `web/cenik.json` jediný zdroj délky zkušební doby, takže 30 tam může být schválená hodnota. Změnit na 30 `predplatne.js`, manifest a podmínky ale znamená změnit předplatné a zásady, a to stavba nesmí. **Majitel:** rozhodněte 14, nebo 30. **SimteGen:** podle toho opravte zdroj ceníku (14), nebo zadejte stavbu, která srovná kód, manifest, podmínky a Play na 30.
2. **Mazání tabulky `odstoupeni` a dalších při smazání účtu** — chybu jsem nenašel, test jsem doplnil. `functions/api/ucet/smazat.js` nemá výčet tabulek. Přes `tabulkySUzivatelem` (`spolecne.js`, dotaz do `sqlite_master`) smaže každou tabulku se sloupcem `uzivatel_id`, a to stejnou funkcí, jakou bere export. Navíc mají `odstoupeni` (0980), `zkusebni_doba` a `upominky` (0920) v migraci `ON DELETE CASCADE` na `uzivatele`. Nový poslední scénář v `uat/scenare.json` („Smazání účtu smaže všechny tabulky s uzivatel_id“):
   - účet A vyplní zakázku, stěnu, skříňku, kusovník, standard, materiál a hlášení;
   - export musí obsahovat všechna tato data a sekce `odstoupeni`, `hlaseni`, `objednavky`, `play_nakupy`, `predplatne`, `standardy`, `upominky` a `zkusebni_doba`. Smazání pracuje se stejným seznamem tabulek;
   - po `POST /api/ucet/smazat` je A odhlášený, export vrací 401 a zakázka ani kusovník nejsou dostupné.

   Přímý počet řádků v D1 API ověřit neumí. Scénář musí zůstat poslední, protože účet A po něm neexistuje. Recenze dál hlásí „tabulky, které kód maže“ podle pevného výčtu, jenže `smazat.js` (ze šablony, neupravuje se) maže obecně, takže takový výčet nemá. **Šablona:** naučit kontrolu číst `tabulkySUzivatelem`.
3. **Účinnost podmínek 2.6 od zveřejnění vs. čl. 10 (oznámení 30 dní předem)** — rozpor platí. `pravni_vydani` zapisuje firma a podmínky generuje `vykresli_zasady.py` ze šablony. **Majitel a šablona:** nastavit účinnost 21. 1. 2027, nebo v podmínkách výslovně omezit okamžitou účinnost na části ve prospěch zákazníka nebo vyžadované zákonem.
4. **Úložiště v prohlížeči `data-koncept:zakazka`** — nepotvrzeno. Takový klíč v kódu není a žádná stránka ve `web/` nemá `data-koncept`. Řetězec pochází z komentáře v `web/simtegen.js` (ř. 2228, „Koncept: jen `<form data-koncept="zakazka">`“). Soubor je ze šablony a stavitel ho neupravuje; kontrola recenze ho mylně čte jako použití. **Šablona:** v komentáři použít jiný příklad, nebo ho z kontroly vynechat. Zakázka se drží pod klíčem `rozpracovana-zakazka` (`web/index.html`, `KLIC_KONCEPTU`), přesně jak je v manifestu a zásadách. Maže se po uložení na server, po smazání zakázky, po odhlášení i po smazání účtu. **Platná část:** koncept obsahuje celou zakázku včetně označení koncového zákazníka a popis v manifestu to neříká. Doplnit „může obsahovat označení vašeho zákazníka“ znamená změnit zásady, a to je mimo rozsah stavby. **Majitel:** schválit doplnění popisu.
5. **Lhůta k odstoupení ve formuláři a v čl. 4 podmínek** — platí pro text, ne pro kód. Tlačítko pro odstoupení (`functions/api/odstoupeni.js`) nabízí jen placené smlouvy (fakturační objednávku nebo nákup v Google Play), a to 14 dní od jejich uzavření, ne od založení účtu. Formulář („Datum uzavření smlouvy (založení účtu)“) i čl. 4 generuje `vykresli_zasady.py` ze šablony. **Šablona:** doplnit, že u předplatného běží lhůta ode dne objednávky nebo nákupu, a pole přejmenovat.
6. **`odstoupeni.hlaseni_id` a jméno v hlášení** — jméno se neukládá. Text hlášení píše kód (`textHlaseni` v `functions/api/odstoupeni.js`): smlouva, čas a číslo odstoupení, bez jména. Jméno jde jen do dvou e-mailů s potvrzením, takže tvrzení zásad platí. **Platná část:** pole manifestu neuvádí odkaz na hlášení podpory. Záznam `odstoupeni` v manifestu dodává šablona. **Šablona:** doplnit „odkaz na hlášení podpory“ do `pole` (cs i en).

_Schvaluje se přes ARGA (simtegen_approve_spec) nebo na mini PC._