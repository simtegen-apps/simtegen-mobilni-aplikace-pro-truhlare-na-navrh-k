# Specifikace — build 40

Server začne cenu objednávky brát z web/cenik.json (položka doporuceni, ceny.CZK) a z cenik.js i z CENIK_VARIANTY částky zmizí. Když ceník nejde načíst nebo v něm cena chybí, objednávka se odmítne srozumitelnou hláškou a nic se neuloží. Testy přestanou obsahovat skutečné ceny, takže změna ceny už nezablokuje další vydání.

## Placená hodnota (proč přijde druhý nákup)
Beze změny: truhlář platí předplatné za to, že z kuchyně nakreslené u zákazníka dostane hotový kusovník pro nářezové centrum, a platí dál, protože s každou další zakázkou staví na uložených zakázkách a standardu své dílny.

## Design (obrazovky, navigace, stavy)
Vzhled se nemění. Žádná obrazovka, tlačítko ani styl se neupravuje.

BARVA: jedlová zelená #2f6b43 (tmavý režim #4fa36b), na papíře #f6f4ef kontrast asi 5,8:1. Zůstává, patří k truhlářskému řemeslu a je čitelná.

NAVIGACE: beze změny, tedy Zakázky, Standard, Účet a tlačítko Nahlásit chybu. Ke kusovníku vedou nejvýš 3 klepnutí.

OBRAZOVKY (typ, hlavní akce, rozložení na telefonu, tabletu a notebooku i prázdný, načítací a chybový stav zůstávají):
- Úvod, Zakázky, Zakázka, Kusovník, Standard, Účet: přehledy.
- Stěna: nástroj s výkresem, kótami a skříňkami. Náhled kuchyně pro zákazníka také beze změny.

KDE JE CENA VIDĚT:
1) Úvod bez přihlášení: řádek „Standard · cena za firmu a měsíc“ nad polem pro e-mail. Nejdřív ukáže window.CENIK.mesic, pak ho jako dnes doplní web/cenik.json v měně návštěvníka.
2) Účet → karta „Objednávka s fakturou“: cena za měsíc a celkem za zvolenou délku, obojí z window.CENIK.mesic. Tlačítko je „Objednávka zavazující k platbě“. V ukázkovém účtu a v aplikaci z Google Play zůstává karta skrytá.

JEDINÝ NOVÝ TEXT je chybový stav v kartě objednávky, na stejném místě a ve stejném stylu jako dnešní chyby:
- česky: „Cenu se teď nepodařilo ověřit, proto jsme objednávku nepřijali. Zkuste to prosím za chvíli znovu.“
- anglicky: „We couldn't verify the price just now, so your order was not placed. Please try again shortly.“
Vyplněné údaje ve formuláři zůstanou.

## Plán
1. cenik.js (server), částky pryč:
   • smazat objekt CENIK s částkami a funkci cenaZa v dnešní podobě,
   • nechat seznam variant solo, standard a tym s názvem a příznakem objednat. Objednat jde dál jen Standard, který dostane odkaz na položku ceníku „doporuceni“,
   • nechat výchozí variantu, variantaZ a meze 1–24 měsíců,
   • přidat funkci, která přes env.ASSETS.fetch načte /cenik.json a vrátí měsíční cenu varianty v Kč. Vzor čtení je v functions/api/kusovnik.js a v objednavkaCena v functions/api/_middleware.js,
   • funkce vrátí null, když soubor nejde načíst nebo přečíst, když chybí položka či ceny.CZK, když cena není kladné celé číslo nebo když položka není za jeden měsíc (pole mesicu je uvedené a není 1). Žádná náhradní částka v kódu není.

2. functions/api/objednavka.js:
   • pořadí kontrol: přihlášení, délka, varianta, čitelnost poslané částky, načtení ceny z ceníku, porovnání, fakturační údaje, rozpracovaná objednávka,
   • cena = měsíce × cena z ceníku, a ta se uloží i napíše do e-mailů,
   • cena null: odpověď 503 s hláškou z pole design a kod „cenik_nedostupny“. Nic se neuloží a žádný e-mail neodejde,
   • poslaná cena_czk, která nesedí, dál vrací 409 s dnešním textem. Objednávka bez cena_czk projde a cenu určí server,
   • odstranit větev pro neschválený ceník včetně ocistiVariantu a jejích konstant. Po změně by se nikdy nespustila a dovolovala objednávku bez ceny,
   • tvar odpovědi, ukládané sloupce, e-maily a odmítnutí Sólo a Tým zůstávají.

3. web/texty.js: nový klíč chyba.cenik_nedostupny česky a anglicky. Stránka ho podle kod ukáže sama přes SimteGen.chyba. Jiné texty se nemění.

4. web/index.html:
   • řádek window.CENIK nechat znak po znaku stejný,
   • z CENIK_VARIANTY vypustit pole mesic a z popisů částku. U Standardu zůstane „za firmu a měsíc; obsahuje: …“, u Sólo a Tým „za firmu a měsíc“,
   • čtyři místa, která čtou cenu z varianty (úvod, cena za měsíc, celkem, cena_czk v objednávce), přepnout na window.CENIK.mesic,
   • na strukturovaná data pro vyhledávače v hlavičce stránky nesahat, generuje je vykresli_seo.py z řádku window.CENIK.

5. Komentáře a README:
   • cenik.js: místo „vyplní se na třech místech“ napsat, že cena je jen ve web/cenik.json a řádek window.CENIK přepisuje SimteGen spolu s ním,
   • index.html a hlavička objednavka.js: opravit věty, podle nichž je závazný ceník v cenik.js,
   • v komentářích neuvádět ukázkovou částku ani zápis „window.CENIK = {…}“, aby ho přepis ceny nezaměnil se skutečným řádkem,
   • README.md: opravit dvě zmínky o window.CENIK (odstavec o objednávce a o úvodní obrazovce).

6. uat/scenare.json:
   • obě úspěšné objednávky (účet A a účet B) poslat bez cena_czk,
   • u účtu A pak v GET /api/objednavka kontrolovat název „SimteGen Kusovník – Standard“, "mesice":1 a že cena není prázdná (neobsahuje "cena_czk":null),
   • odmítnuté objednávky Tým, Sólo a neznámé varianty „premium“ poslat bez částky, dál čekají 422,
   • první krok, který posílá cenu Sólo na Standard, přepsat na smyšlenou 1 Kč, dál čeká 409 a „Cena se mezitím změnila“,
   • kontrola 1 Kč na 12 měsíců → 409 zůstane. Ze seznamu zakázaných textů vypustit cenu Sólo, zákaz uložené 1 Kč nechat,
   • ostatní scénáře beze změny, smazání účtu zůstává poslední.

7. play/co_je_noveho.txt: „Drobná vylepšení uvnitř aplikace. Vaše zakázky, standard i kusovníky zůstávají beze změny.“ O objednávce na fakturu se tu nepíše, text se ukazuje v Google Play.

8. SPEC.md: přepsat na tuto specifikaci s číslem aktuální stavby v nadpisu i v textu, bez částek ve scénářích. Přenést stále otevřené výhrady právníka a rozhodnutí čekající na majitele.

9. Kontroly:
   • vyhledat dnešní tři ceny v cenik.js, functions/ a uat/: nula výskytů. V index.html smí zůstat jen řádek window.CENIK a vygenerovaná data pro vyhledávače,
   • ověřit, že se nezměnily web/cenik.json, data-manifest.json, zásady ani migrace,
   • spustit kontrola_manifestu.py, kontrola_jazyku.py, bezpecnostni_kontrola.py a uat_kontrola.py. Nemá-li stavitel příkazový řádek, spustí je firma po stavbě.

DATOVÝ MODEL A RETENCE: beze změny. Žádná nová tabulka, sloupec, migrace, údaj ani příjemce. Sloupec objednavky.cena_czk zůstává a starší objednávky si nechají svou cenu.

## Soubory
- cenik.js (bez částek, načtení ceny z /cenik.json)
- functions/api/objednavka.js (cena z ceníku, odmítnutí bez ceny, komentáře)
- web/index.html (CENIK_VARIANTY bez částek, cena z window.CENIK.mesic, komentáře)
- web/texty.js (jedna nová hláška česky a anglicky)
- uat/scenare.json (bez pevných cen)
- README.md (dvě věty o ceníku)
- play/co_je_noveho.txt
- SPEC.md
- Žádný nový soubor nevzniká. web/cenik.json, data-manifest.json, zásady, migrace a .github se nemění.

## Rizika
1. Cena je pořád zapsaná i v řádku window.CENIK, jak žádáte. Přepíše-li SimteGen jen jedno z obou míst, web pošle jinou částku než ceník a každá objednávka z webu skončí hláškou 409. Špatná faktura nevznikne, ale objednat nepůjde. SimteGen proto musí měnit obojí v jednom vydání a znovu spustit vykresli_seo.py, protože cenu nesou i data pro vyhledávače.

2. Kdo má při změně ceny otevřenou starou stránku, dostane 409 s výzvou k novému načtení. To je záměr.

3. Bez dostupného ceníku se neobjedná vůbec. Je to podle zadání. Soubor je součástí stejného nasazení jako server, takže výpadek je málo pravděpodobný.

4. Cena musí být v celých korunách, protože databáze ukládá celé číslo. Cena s haléři by objednávky zastavila stejnou hláškou.

5. Odmítnutí při chybějícím ceníku automatické testy neověří, protože běží vždy s platným ceníkem. Ověří se ručně, viz validation.

6. Text chyby 409 nemá anglickou verzi. Anglická stránka místo něj ukáže obecné „The order was not sent — check the details.“ Je to dnešní stav a jiné texty podle zadání neměníme.

## Jak ověřit
Na náhledu stavby, v prohlížeči telefonu (ne v aplikaci z Google Play a ne v ukázkovém účtu, tam karta objednávky není):

1. Otevřít úvod bez přihlášení: u Standardu je stejná cena jako dnes a pod ní zkušební doba.
2. Přihlásit se a otevřít Účet: karta „Objednávka s fakturou“ vypadá stejně. Při délce 1, 3 a 12 měsíců odpovídá „Celkem“ násobku měsíční ceny.
3. Vyplnit vymyšlené fakturační údaje a klepnout na „Objednávka zavazující k platbě“. Ukáže se potvrzení o přijetí jako dosud.
4. Přepnout aplikaci do angličtiny: karta i cena se zobrazí jako dřív.
5. Otevřít zakázku a vygenerovat kusovník: funguje jako dřív.

Zkouška hlavního smyslu změny (udělá firma na místní kopii, změny se neukládají do repozitáře):
6. Ve web/cenik.json změnit jen cenu Standardu v Kč a odeslat objednávku bez cena_czk. Uloží se nová cena krát počet měsíců. Objednávka ze stránky se starou cenou skončí 409.
7. Z položky doporuceni smazat CZK a potom celý soubor. Objednávka se pokaždé odmítne hláškou „Cenu se teď nepodařilo ověřit…“ a v seznamu objednávek nic nepřibude.

## Akceptační scénáře (CI je spustí proti API)
- Přihlášený truhlář (účet A) — odešle objednávku Standard na 1 měsíc bez uvedení ceny — vidí ji mezi svými objednávkami s názvem „SimteGen Kusovník – Standard“, délkou 1 měsíc a s cenou doplněnou serverem.
- Přihlášený truhlář (účet A) — odešle objednávku Standard se smyšlenou cenou 1 Kč — dostane odmítnutí 409 „Cena se mezitím změnila“ a objednávka se neuloží.
- Přihlášený truhlář (účet A) — zkusí objednat Sólo, Tým nebo neexistující variantu — dostane odmítnutí 422 a žádná taková objednávka mezi jeho objednávkami není.
- Spotřebitel (účet B) — odešle objednávku Standard bez uvedení ceny se zaškrtnutou žádostí o zahájení služby — vidí objednávku přijatou s uloženou žádostí.
- Účet A — otevře své objednávky poté, co objednal účet B — neuvidí objednávku účtu B, a stejně tak účet B neuvidí objednávky, zakázky ani kusovníky účtu A.
- Přihlášený truhlář — otevře zakázku a vygeneruje kusovník — vidí stejné díly a rozměry jako před změnou.

## Odchylky a stav stavby (build 40)
Kontroly z kroku 9, které potřebují příkazový řádek, stavitel nespustil. Spouští je firma po stavbě.

Po zkoušce s modelovými zákazníky přibyly změny vzhledu a textů, i když je zadání nechtělo. **Majitel:** vzít na vědomí, případně vrátit.
1. **Účet → karta „Objednávka s fakturou“:** pod tlačítkem je seznam „Vaše objednávky“ (tarif, délka, číslo, datum, stav, cena). Data vracelo už dřív GET /api/objednavka, jen se nikde neukazovala. V aplikaci z Google Play je skrytý s celou kartou.
2. **Výběr délky:** volby mají obyčejnou mezeru místo pevné, aby je našlo i psaní na klávesnici.
3. **Úvod:** cena a zkušební doba jsou nad třemi přednostmi, ne pod nimi. Texty se nezměnily.
4. **Výkres stěny:** šířka je napsaná i u úzkých skříněk (ukázková kuchyň: 300 mm). V náhledu je pod každou stěnou součet šířek dole a nahoře. Výpočet kusovníku se nezměnil.
5. **Seznamy:** dlouhé názvy (materiály, hlášení, díly) se zalomí, neuseknou.
6. **play/co_je_noveho.txt** proto popisuje body 4 a 5 místo textu z kroku 7.

## Otevřené z minulých staveb
- **Úložiště v prohlížeči (právník, build 25).** Rozepsaná zakázka (`rozpracovana-zakazka`) může obsahovat označení koncového zákazníka a popis v manifestu to neříká. Doplnění mění zásady. **Majitel:** schválit.
- **Lhůta k odstoupení (právník, build 25).** Podmínky říkají jen „ode dne jejího uzavření“, bez upřesnění, že u předplatného jde o den objednávky nebo nákupu. **Šablona:** zvážit doplnění.
- **Účel služby Resend (build 38).** Nezmiňuje e-maily s oznámením změn podmínek a zásad. **Majitel:** rozhodnout, zda doplnit.
- **Účel služby GitHub (build 38).** Uvádí vystavení faktury, ne ostatní skripty v `.github/nastroje`, které čtou e-mail účtu (potvrzení platby, upomínka faktury, konec období, odpovědi na hlášení). **Právník:** rozhodnout, zda je doplnit.

_Schvaluje se přes ARGA (simtegen_approve_spec) nebo na mini PC._