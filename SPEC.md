# Specifikace — build 38

Objednávka předplatného se přestane zrcadlit na GitHub: z functions/api/objednavka.js zmizí celý kód i komentáře o něm a aplikace na GitHub posílá už jen hlášení. U služby Resend dostane manifest vaše znění o odeslání objednávky a potvrzení, česky i anglicky, a právní stránky se přegenerují. Aplikace dostane v českém obchodě název „Kusovník: seznam dílů skříněk“ a žádost spotřebitele i potvrzovací e-mail doslovné znění od advokáta.

## Placená hodnota (proč přijde druhý nákup)
Beze změny: truhlář platí předplatné za to, že z kuchyně nakreslené u zákazníka dostane hotový kusovník pro nářezové centrum, a vrací se s každou další zakázkou, protože staví na uložených zakázkách a standardu své dílny.

## Design (obrazovky, navigace, stavy)
Design se nemění. Žádná obrazovka, tlačítko ani styl se neupravuje.

BARVA: jedlová zelená #2f6b43 (tmavý režim #4fa36b), na papíře #f6f4ef kontrast asi 5,8:1. Zůstává, protože patří k truhlářskému řemeslu a je čitelná.

NAVIGACE: beze změny, tedy Zakázky, Standard, Účet a tlačítko Nahlásit chybu. Ke kusovníku vedou nejvýš 3 klepnutí.

OBRAZOVKY (typy, hlavní akce, rozložení na telefonu, tabletu a notebooku i prázdné, načítací a chybové stavy zůstávají):
- Úvod, Zakázky, Zakázka, Kusovník, Standard, Účet: přehledy.
- Stěna: nástroj s výkresem, kótami a skříňkami. Náhled kuchyně pro zákazníka také beze změny.

KDE JE ZADÁNÍ VIDĚT:
1) Účet → karta objednávky → zaškrtnout „jako spotřebitel“ → objeví se samostatné, předem nezaškrtnuté políčko se schváleným zněním. Odesílá se tlačítkem „Objednávka zavazující k platbě“. Kartu vidí jen přihlášený zákazník v prohlížeči; v ukázkovém účtu a v aplikaci z Google Play zůstává skrytá.
2) Zásady a zpracovatelská smlouva (česky i anglicky): řádky služeb Resend a GitHub mají nové znění.
3) Název „Kusovník: seznam dílů skříněk“ v českém záznamu v obchodě, v instalované webové aplikaci a na stránce bez připojení.

Zrušené zrcadlení zákazník nepozná: potvrzení na obrazovce i e-maily zůstávají stejné.

## Plán
0. Znění ze zadání (viz odchylka 1):
   • data-manifest.json, aplikace.nazev: „Kusovník: seznam dílů skříněk“,
   • web/texty.js, objednavka.souhlas česky i anglicky, a text e-mailu ve functions/api/objednavka.js pro spotřebitele se zaškrtnutou žádostí: doslova podle advokáta,
   • komentáře v objednavka.js a odstavec v README.md: místo § 1837 l) výslovná žádost podle § 1824a odst. 3.

1. functions/api/objednavka.js, odstranit zrcadlení:
   • v onRequestPost smazat volání zrcadliDoIssue a zápis issue_cislo do tabulky objednavky,
   • z odpovědi vypustit pole zrcadlo; zůstane { id, stav: "nova", emaily }. Frontend toto pole u objednávky nečte,
   • smazat celou funkci zrcadliDoIssue včetně volání api.github.com a čtení GITHUB_ISSUES_TOKEN a GITHUB_REPO.

2. functions/api/objednavka.js, komentáře:
   • v hlavičce nahradit část o GitHubu pravdivou větou: provozovatel dostane kopii e-mailem a firma si čekající objednávky načte podepsaným dotazem /api/k-fakturaci (jen číslo, měsíce a varianta),
   • u VARIANTA_ZAKAZANE a ocistiVariantu vypustit zmínky o GitHub issue a Markdownu. Zůstane důvod, který platí dál: text z prohlížeče jde do e-mailu a do podkladů k faktuře, proto projdou jen znaky názvu varianty,
   • samotné síto, výpočet ceny, kontroly, ukládání a oba e-maily se nemění.

3. data-manifest.json, služba Resend, doplnit na konec:
   • ucel: „odeslání objednávky provozovateli a potvrzení zákazníkovi, provozovateli včetně fakturačních údajů“,
   • ucel_en: „sending the order to the operator and a confirmation to the customer, the operator's copy including billing details“,
   • ostatní části obou textů zůstanou. Kromě názvu z kroku 0 a účelu služby GitHub (odchylka 4) se nic dalšího v manifestu nemění, zejména ne pravni_vydani.

4. Přegenerovat, ne ručně:
   • vykresli_zasady.py: změní se zasady.html, privacy.html, zpracovatelska-smlouva.html, data-processing-agreement.html a ZAZNAM_O_ZPRACOVANI.md,
   • vykresli_aplikaci.py: nový název v manifest.webmanifest, offline.html, play/zaznam.json a play/BEZPECNOST_DAT.md.
   Nemá-li stavitel příkazový řádek, spustí generátory firma po stavbě jako minule.

5. README.md, odstavec „Objednávka předplatného je v aplikaci“: vypustit „do issue jen číslo a délka“ a „SimteGen na issue reaguje“, protože by to po kroku 1 nebyla pravda. Nově: firma se o objednávce dozví z kopie e-mailem a z podepsaného dotazu /api/k-fakturaci, pak přidělí číslo a spustí workflow Faktura. Odstavec o Schránce zůstává.

6. uat/scenare.json, nový scénář „Název v obchodě a žádost spotřebitele…“: nový název, obě schválená znění, objednávka účtu B s uloženou žádostí a bez pole zrcadlo v odpovědi, účet A ji nevidí. Ostatní scénáře beze změny, mazání účtu zůstává poslední.

7. play/co_je_noveho.txt: „Aplikace má v Google Play nový název: Kusovník: seznam dílů skříněk. V zásadách ochrany osobních údajů jsme zpřesnili, jaké e-maily vám aplikace posílá. Vaše zakázky, standard i kusovníky zůstávají beze změny.“ O objednávce se tu nepíše, protože text se ukazuje v Google Play.

8. SPEC.md: přepsat na tuto specifikaci s číslem aktuální stavby v nadpisu i v textu. Z minulé verze ponechat jen otevřené výhrady právníka 4 (úložiště v prohlížeči) a 5 (lhůta k odstoupení). „Build 25“ u stránky Kontakt v README zůstává, tehdy vznikla.

9. Kontroly:
   • vyhledat v objednavka.js „github“, „issue“ a „zrcadl“ bez ohledu na velikost písmen: nula výskytů,
   • porovnat se zadáním znak po znaku název, obě znění objednavka.souhlas a text e-mailu,
   • spustit kontrola_manifestu.py, kontrola_jazyku.py, kontrola_migraci.py, bezpecnostni_kontrola.py a uat_kontrola.py,
   • ověřit, že se proti main nezměnila žádná migrace ani pravni_vydani.

DATOVÝ MODEL A RETENCE: beze změny, žádná migrace. Sloupec objednavky.issue_cislo v databázi zůstane, u nových objednávek bude prázdný. Tabulka hlaseni a její issue_cislo fungují dál. Nevzniká nový údaj, příjemce ani zpracování: e-maily s objednávkou aplikace posílá už dnes.

## Soubory
- functions/api/objednavka.js (odstranění zrcadlení, text e-mailu, komentáře)
- web/texty.js (objednavka.souhlas, cs a en)
- data-manifest.json (aplikace.nazev, ucel a ucel_en služeb Resend a GitHub)
- web/manifest.webmanifest, web/offline.html, play/zaznam.json, play/BEZPECNOST_DAT.md (přegeneruje vykresli_aplikaci.py)
- web/zasady.html, web/privacy.html, web/zpracovatelska-smlouva.html, web/data-processing-agreement.html, ZAZNAM_O_ZPRACOVANI.md (přegeneruje vykresli_zasady.py)
- README.md (odstavec o objednávce)
- uat/scenare.json (jeden nový scénář)
- play/co_je_noveho.txt
- SPEC.md
- Žádný nový soubor nevzniká.

## Rizika
1. Jak se firma dozví o objednávce: zůstává kopie e-mailem na kontaktní adresu a podepsaný dotaz /api/k-fakturaci, který vrací čekající objednávky za posledních 14 dní. Zrcadlení přitom podle kódu nic nevytváří už dnes, protože šablona token pro GitHub před objednávkou schová. Smazání tedy fakturaci nezhorší. Že se SimteGen na /api/k-fakturaci opravdu ptá, z tohoto repozitáře ověřit nejde. Před nasazením to potvrďte.

2. Starší objednávky mohly na GitHubu vytvořit veřejné záznamy s číslem objednávky, délkou a variantou, bez údajů o zákazníkovi. Tato stavba je nemaže. Pokud existují, zavře nebo smaže je majitel.

3. Účel služby Resend nezmiňuje e-maily s oznámením změn podmínek a zásad (viz odchylka 2).

4. Text zásad, zpracovatelské smlouvy a záznamu o zpracování se změní bez nové verze a data, protože pravni_vydani se podle zadání nemění. Právník s tím nesouhlasí, před vydáním musí rozhodnout majitel (odchylka 5).

5. Písmeno l) zůstane v komentáři migrace 0005_objednavky.sql a v .github. Migrace se podle zadání nemění, .github patří majiteli. Zákazník ani jedno nevidí.

6. Potvrzovací e-mail je jen česky i pro zákazníka s anglickou aplikací. Je to dosavadní stav a schválené anglické znění e-mailu v zadání není.

7. Název v obchodě se po vydání neukáže hned, Google změnu kontroluje. Anglický název „Kusovník: Cabinet Cutting List“ zůstává.

## Jak ověřit
Na náhledu stavby, v prohlížeči telefonu (ne v aplikaci z Google Play a ne v ukázkovém účtu, tam karta objednávky není):

1. Přihlásit se, otevřít Účet a kartu objednávky, zaškrtnout „jako spotřebitel“. Objeví se nezaškrtnuté políčko „Výslovně žádám, aby placená služba začala…“ končící „(§ 1837 písm. a) občanského zákoníku).“ Porovnat se zadáním.
2. Přepnout aplikaci do angličtiny a stejné políčko porovnat s anglickým zněním.
3. Vyplnit vymyšlené fakturační údaje, zaškrtnout obě políčka a klepnout na „Objednávka zavazující k platbě“. Ukáže se potvrzení o přijetí jako dosud.
4. Otevřít Zásady a najít řádek Resend: je tam „odeslání objednávky provozovateli a potvrzení zákazníkovi“, a to jen jednou. U GitHubu je evidence hlášení a vystavení faktury. Totéž v anglické verzi.
5. Otevřít /manifest.webmanifest: název je „Kusovník: seznam dílů skříněk“.
6. Poslat hlášení tlačítkem Nahlásit chybu: v Účtu se objeví v seznamu jako dřív.
7. Otevřít zakázku a vygenerovat kusovník: funguje jako dřív.

Co náhled neukáže: e-maily neposílá a token pro GitHub nemá. Text e-mailu a zmizení zrcadlení se proto ověří čtením functions/api/objednavka.js (krok 9). Po nasazení to potvrdí první skutečná objednávka: přijde kopie na kontaktní adresu a v repozitáři nevznikne záznam „Objednávka č.“.

## Akceptační scénáře (CI je spustí proti API)
- Spotřebitel z účtu B — odešle objednávku Standard na 1 měsíc za 449 Kč se zaškrtnutou žádostí o zahájení — vidí objednávku přijatou s uloženou žádostí a odpověď serveru už neobsahuje údaj o zrcadlení.
- Účet A — otevře své objednávky poté, co objednal účet B — neuvidí objednávku účtu B.
- Zákazník s českou i anglickou aplikací — načte texty aplikace — vidí přesně schválené znění žádosti s § 1837 písm. a), anglicky Section 1837(a), a nikde staré znění o ztrátě práva.
- Návštěvník — otevře údaje instalovatelné aplikace (manifest.webmanifest) — vidí název „Kusovník: seznam dílů skříněk“ a krátký název „Kusovník“.
- Přihlášený truhlář — otevře zakázku a vygeneruje kusovník — vidí stejné díly a rozměry jako před změnou.
- Účet B — vyžádá si zakázku a kusovník účtu A — neuvidí žádná data účtu A.

## Odchylky od schválené specifikace (build 38)
1. **Znění nebyla hotová.** Schválená specifikace počítala s tím, že název, znění od advokáta a komentáře k § 1837 už ve větvi jsou. Větev ale vychází z main, kam se build 36 nedostal, a měla znění původní. Doplněny jsou proto podle zadání majitele (krok 0) a s nimi celý akceptační scénář.
2. **Resend.** Ze stejného důvodu ve větvi nebyl ani text právníka z buildu 36, takže se nic nenahrazovalo, jen doplnilo. Právník tehdy přidal i „oznámení změn podmínek a zásad“; zadání to nežádá, proto to v účelu není. **Majitel:** rozhodnout, zda doplnit.
3. **Generátory a kontroly** z kroků 4 a 9 stavitel nespustil, nemá příkazový řádek. Spouští je firma po stavbě.
4. **GitHub a faktury (výhrada právníka).** Workflow Faktura běží na serverech GitHubu (`.github/workflows/faktura.yml`, `ubuntu-latest`) a čte tam fakturační údaje a e-mail účtu. Manifest o tom mlčel a tvrdil, že GitHub e-mail a jméno nevidí. Účel služby GitHub to teď říká česky i anglicky a slib o šifrování omezuje na hlášení. Postup sám se nemění. E-mail účtu čtou i další skripty v `.github/nastroje` (potvrzení platby, upomínka faktury, upozornění na konec období a odpovědi na hlášení); výhrada je nejmenovala a účel je zatím neuvádí. **Právník:** rozhodnout, zda je doplnit.
5. **Verze a účinnost právních textů (výhrada právníka, NEVYŘEŠENO).** Právník chce pro změněné zásady, zpracovatelskou smlouvu a záznam o zpracování nové verze a u zásad účinnost nejméně 30 dní po vydání. Stavitel to nezměnil: zadání majitele i pravidla stavby úpravu `pravni_vydani` zakazují, razítko píše firma a kontrola vyžaduje verzi shodnou s `VERZE_DOKUMENTU` ve `vykresli_zasady.py` ze šablony. Právník výhradu zopakoval pro všechny tři dokumenty; u smlouvy žádá i lhůtu oznámení a předchozí verzi (`drive`).
   • Proč to nejde v této větvi: číslo verze na stránkách bere generátor z `VERZE_DOKUMENTU`, ne z manifestu. Razítko s jinou verzí kontrola (`vydani_nesedi`) odmítne a u smlouvy a záznamu odmítne i samotnou změnu data. Vlastní verzi pro změnu účelů v manifestu jednoho produktu šablona neumí.
   • **Majitel, před vydáním:** povolit změnu `pravni_vydani`, kterou zadání zakazuje.
   • **Firma, před vydáním:** v šabloně přidat nové verze zásad, smlouvy a záznamu; u zásad a smlouvy věcné, se shrnutím změny česky i anglicky. Pak spustit generátor s novým razítkem. Při vydání 23. 12. 2026 mohou zásady i smlouva platit nejdříve od 22. 1. 2027, prakticky od 27. 1. 2027 společně s podmínkami.
   • Samotný odklad účinnosti zásad (`posun` v `vydani()`) kontrola připouští a vyřešil by lhůtu, ne ale dvě znění pod verzí 2.9 ani smlouvu.

## Otevřené výhrady právníka z buildu 25
- **4. Úložiště v prohlížeči.** Rozepsaná zakázka (`rozpracovana-zakazka`) může obsahovat označení koncového zákazníka a popis v manifestu to neříká. Doplnění mění zásady. **Majitel:** schválit.
- **5. Lhůta k odstoupení.** Formulář uvádí „Datum objednání předplatného“. Čl. 4 podmínek dál říká jen „ode dne jejího uzavření“, bez upřesnění, že u předplatného jde o den objednávky nebo nákupu. **Šablona:** zvážit doplnění.

_Schvaluje se přes ARGA (simtegen_approve_spec) nebo na mini PC._