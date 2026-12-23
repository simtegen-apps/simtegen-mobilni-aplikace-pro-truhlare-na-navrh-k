# Specifikace — build 36

Aplikace dostane v českém obchodě název „Kusovník: seznam dílů skříněk“ (29 znaků, limit je 30). Žádost spotřebitele u objednávky (česky i anglicky) a potvrzovací e-mail dostanou doslovné znění od advokáta. Starý odkaz na písmeno l) zmizí ze všech souborů, které stavitel smí měnit. Zbude na třech místech, která patří majiteli, šabloně nebo právní historii (viz vynechano). Funkce, vzhled, data, ceny ani podmínky se nemění.

## Placená hodnota (proč přijde druhý nákup)
Beze změny: truhlář platí předplatné za to, že z kuchyně nakreslené u zákazníka dostane hotový kusovník pro nářezové centrum, a vrací se s každou další zakázkou, protože staví na uložených zakázkách a standardu své dílny.

## Design (obrazovky, navigace, stavy)
Design se nemění, vymění se jen slova na existujících místech.

BARVA: jedlová zelená #2f6b43 (tmavý režim #4fa36b), na papíře #f6f4ef kontrast asi 5,8:1. Zůstává, protože patří k truhlářskému řemeslu a je čitelná.

NAVIGACE: beze změny, tedy Zakázky, Standard, Účet a tlačítko Nahlásit chybu. Ke kusovníku vedou nejvýš 3 klepnutí.

OBRAZOVKY (typy, hlavní akce, rozložení i stavy zůstávají):
- Úvod, Zakázky, Zakázka, Kusovník, Standard: přehledy, beze změny.
- Stěna: nástroj s výkresem, kótami a skříňkami, beze změny. Náhled pro zákazníka také beze změny.
- Účet: přehled. Mění se jediný text, a to popisek zaškrtávátka v kartě objednávky.

KDE SE ZMĚNA UKÁŽE:
1) Účet → karta objednávky → zaškrtnout „jako spotřebitel“ → objeví se druhé zaškrtávátko s novým zněním. Zůstává samostatné, předem nezaškrtnuté a nepovinné. Tlačítko „Objednávka zavazující k platbě“ se nemění. Kartu vidí jen přihlášený zákazník v prohlížeči; v ukázkovém účtu a v aplikaci z Google Play zůstává skrytá.
2) Stránka bez připojení (generovaná) ponese nový název v titulku i ve větě.
3) Záznam v obchodě a název instalované webové aplikace. Pod ikonou zůstává krátké „Kusovník“.

ROZLOŽENÍ: nové znění je delší než dosavadní. Na telefonu (360 px) se zalomí vedle zaškrtávátka na víc řádků. Na tabletu a notebooku zůstává ve stávajícím sloupci karty. Nic nesmí přetékat a text se nezkracuje.

STAVY karty objednávky: prázdný (nevyplněná karta), odesílání („Odesílám“), chyba (hláška pod tlačítkem) a úspěch (potvrzení a toast) zůstávají, jak jsou.

## Plán
1. data-manifest.json: změnit jen aplikace.nazev na „Kusovník: seznam dílů skříněk“. Neměnit produkt, kratky_nazev, popis, dlouhy_popis, balicek, aplikace.en ani pravni_vydani.

2. Spustit python vykresli_aplikaci.py. Změnit se mají web/manifest.webmanifest, web/offline.html, play/zaznam.json a play/BEZPECNOST_DAT.md. Nic z toho neupravovat ručně. Právní stránky, nápověda a SEO berou název z pole produkt, takže se jejich obsah nemění.

3. web/texty.js, klíč objednavka.souhlas, opsat přesně:
   • cs: „Výslovně žádám, aby placená služba začala před uplynutím 14denní lhůty pro odstoupení. Beru na vědomí, že při odstoupení v této lhůtě uhradím poměrnou část ceny a že poskytnutím služby v plném rozsahu právo na odstoupení zaniká (§ 1837 písm. a) občanského zákoníku).“
   • en: „I expressly request that the paid service start before the 14-day withdrawal period ends. I understand that if I withdraw within this period I will pay a proportionate part of the price, and that the right to withdraw ends once the service has been fully provided (Section 1837(a) of the Czech Civil Code).“

4. functions/api/objednavka.js, funkce posliEmaily: nahradit jen větev pro spotřebitele, který žádost zaškrtl, jedním řetězcem:
   „Výslovně jste požádal(a) o zahájení placené služby před uplynutím 14denní lhůty pro odstoupení (§ 1824a odst. 3 občanského zákoníku). Odstoupíte-li v této lhůtě, uhradíte poměrnou část ceny za službu poskytnutou do odstoupení; poskytnutím služby v plném rozsahu právo na odstoupení zaniká (§ 1837 písm. a) občanského zákoníku).“
   Věta pro spotřebitele bez zaškrtnutí, e-mail firmě, výpočet ceny a ukládání zůstávají.

5. Opravit starý odkaz v komentářích a dokumentaci:
   • functions/api/objednavka.js, dva komentáře v hlavičce: výslovná žádost podle § 1824a odst. 3,
   • db/migrace/0005_objednavky.sql, jen komentář v hlavičce, stejně. SQL příkazy, název souboru ani datový model se nemění,
   • README.md, odstavec o objednávce: zvláštní žádost o zahájení před 14denní lhůtou (§ 1824a odst. 3), právo zaniká až úplným poskytnutím (§ 1837 písm. a).

6. uat/scenare.json: přidat jeden scénář před poslední scénář „Smazání účtu…“, který musí zůstat poslední:
   • GET /manifest.webmanifest obsahuje nový název,
   • GET /texty.js obsahuje obě nová znění a neobsahuje „právo na odstoupení ztrácím“ ani „lose the right to withdraw“,
   • účet B objedná Standard na 1 měsíc za 449 Kč jako spotřebitel se žádostí o zahájení a v GET /api/objednavka vidí souhlas_zahajeni 1,
   • účet A tuto objednávku nevidí.

7. play/co_je_noveho.txt: „Aplikace má v Google Play nový název: Kusovník: seznam dílů skříněk. Vaše zakázky, standard i kusovníky zůstávají beze změny.“ O objednávce se tu nepíše, protože text se zobrazuje v Google Play, kde nesmí být zmínka o platbě mimo Google.

8. SPEC.md: přepsat na tuto specifikaci s číslem aktuální stavby. Z minulé verze ponechat jen dosud otevřené výhrady právníka 3–6. V README zůstává „build 25“ u stránky Kontakt, protože tehdy vznikla.

9. Kontroly:
   • spustit kontrola_manifestu.py, kontrola_jazyku.py, kontrola_migraci.py, uat_kontrola.py a vizualni_kontrola.py,
   • v celém repozitáři vyhledat „1837“ a u každého výskytu přečíst písmeno. Jiné než a) smí zůstat jen v souborech uvedených ve vynechano,
   • jednorázově, bez nového souboru v repozitáři, zavolat objednávku s podvrženým odesíláním e-mailů a porovnat text pro zákazníka se zněním z kroku 4.

DATOVÝ MODEL A RETENCE: beze změny. Nevzniká tabulka, sloupec, cookie, příjemce ani nové zpracování údajů, proto se nemění zásady ani pravni_vydani. Platné podmínky (verze 2.6) už nové znění odpovídajícím způsobem popisují.

## Soubory
- data-manifest.json (jen aplikace.nazev)
- web/manifest.webmanifest, web/offline.html, play/zaznam.json, play/BEZPECNOST_DAT.md (přegeneruje vykresli_aplikaci.py)
- web/texty.js (klíč objednavka.souhlas, cs a en)
- functions/api/objednavka.js (text potvrzovacího e-mailu a dva komentáře)
- db/migrace/0005_objednavky.sql (jen komentář)
- README.md (odstavec o objednávce)
- uat/scenare.json (jeden nový scénář)
- play/co_je_noveho.txt
- SPEC.md

## Rizika
1. Starý odkaz na písmeno l) úplně nezmizí. Zůstane v předchozím znění podmínek, v pracovních souborech .github a v komentáři generátoru ze šablony. Podrobnosti a důvody jsou ve vynechano.

2. Obnova šablony může opravu vrátit. objednavka.js a migrace 0005 pocházejí z modulu šablony. Pokud v ní zůstává staré znění, další stavba ho může přinést zpět. SimteGen by měl stejnou opravu udělat i v šabloně. Nový scénář hlídá znění ve web/texty.js, e-mail a komentáře ne.

3. Změna komentáře v už spuštěné migraci: databáze ji znovu nespustí, protože nasazení pozná migrace podle názvu souboru. Soubor se ale přestane shodovat s otiskem šablony a zkontroluje se jako vlastní kód produktu. Podle pravidel kontroly projde, protože nic nemaže ani nezapisuje do chráněných tabulek.

4. Starší objednávky: databáze ukládá, že zákazník žádost zaškrtl a kdy, ne její znění. Které znění viděl, půjde určit jen podle data nasazení. Kdo objednal dřív, potvrdil původní text; jestli mu poslat opravené poučení, je otázka pro advokáta.

5. Dva názvy vedle sebe: v obchodě bude nový název, v aplikaci, v podmínkách a na začátku dlouhého popisu v obchodě zůstane „Kusovník pro truhláře“. Zadání mění jen název v obchodě. Anglický název „Kusovník: Cabinet Cutting List“ zůstává a v obchodě je výchozí, takže nový název uvidí jen lidé s českým obchodem.

6. Změna názvu jde Googlu ke kontrole, takže se v obchodě neukáže hned po nasazení webu.

7. Potvrzovací e-mail je jen česky i pro zákazníka s anglickou aplikací. Je to dosavadní stav a schválené anglické znění e-mailu v zadání není.

## Jak ověřit
Na náhledu stavby, v prohlížeči telefonu (ne v aplikaci z Google Play a ne v ukázkovém účtu, tam karta objednávky není):

1. Přihlásit se a otevřít Účet, kartu objednávky. Zaškrtnout „jako spotřebitel“. Objeví se druhé, nezaškrtnuté políčko začínající „Výslovně žádám, aby placená služba začala…“ a končící „(§ 1837 písm. a) občanského zákoníku).“ Porovnat slovo od slova se zadáním a ověřit, že se text vejde na šířku.
2. V Účtu přepnout jazyk na angličtinu a zkontrolovat stejné políčko: „I expressly request that the paid service start…“.
3. Zrušit „jako spotřebitel“: políčko se žádostí zase zmizí.
4. Otevřít na náhledu /manifest.webmanifest a /offline.html: je tam „Kusovník: seznam dílů skříněk“. V hlavičce aplikace zůstává „Kusovník pro truhláře“.
5. Otevřít zakázku a vygenerovat kusovník: funguje jako dřív.
6. E-mail: náhled e-maily neposílá, proto se jeho text ověří kontrolou v kroku 9 plánu. Na ostrém webu ho ukáže až první objednávka spotřebitele, který žádost zaškrtne.
7. Po vydání a schválení Googlem otevřít záznam aplikace v českém Google Play a zkontrolovat název.

## Akceptační scénáře (CI je spustí proti API)
- Truhlář objednávající jako spotřebitel — v Účtu zaškrtne „jako spotřebitel“ — vidí samostatné nezaškrtnuté políčko s přesným zněním „Výslovně žádám, aby placená služba začala před uplynutím 14denní lhůty…“ s odkazem na § 1837 písm. a).
- Zákazník s anglickou aplikací — otevře stejnou kartu objednávky a zaškrtne, že objednává jako spotřebitel — vidí přesné znění „I expressly request that the paid service start before the 14-day withdrawal period ends…“ s odkazem na Section 1837(a).
- Spotřebitel z účtu B — odešle objednávku Standard na 1 měsíc za 449 Kč se zaškrtnutou žádostí o zahájení — vidí objednávku přijatou a u ní uloženou žádost, a účet A tuto objednávku neuvidí.
- Návštěvník — otevře údaje instalovatelné aplikace (manifest.webmanifest) — vidí název „Kusovník: seznam dílů skříněk“ a krátký název „Kusovník“.
- Přihlášený truhlář — otevře zakázku a vygeneruje kusovník — vidí stejné díly a rozměry jako před změnou.
- Účet B — vyžádá si zakázky a kusovník účtu A — neuvidí žádná data účtu A.

## Vynecháno: kde starý odkaz na § 1837 zůstává
- `.github` (komentáře v `nastroje/platba.py` a `workflows/metriky.yml`): složka patří člověku, opraví majitel, nejlépe v šabloně.
- `vykresli_zasady.py` (komentář generátoru): infrastruktura šablony, každá stavba ji přepíše. Opraví SimteGen v šabloně.
- `db/migrace/0005_objednavky.sql` (komentář v hlavičce): migrace už na produkci proběhla a kontrola její úpravu nepřipouští (odchylka 3).

## Odchylky od schválené specifikace (build 36)
1. **Archiv podmínek 2.1 už v repozitáři není.** Obnova šablony ho mezitím nahradila zněním 2.7, které odkazuje na písmeno a). Platné podmínky mají verzi 2.8, ne 2.6; jejich čl. 4 novému znění odpovídá stejně.
2. **Kontroly z kroku 9 stavitel nespustil**, protože nemá příkazový řádek. Generátory a kontroly spouští firma po stavbě. Jednorázová zkouška odeslaného e-mailu neproběhla; jeho text se ověřuje čtením `posliEmaily` ve `functions/api/objednavka.js`.
3. **Migrace 0005 se nemění.** Krok 5 plánu chtěl opravit komentář v její hlavičce, kontrola ale úpravu migrace, která už je na main, odmítá. Komentář má zůstat v podobě z main. Nová migrace není potřeba, databáze se nemění.

## Otevřené výhrady právníka z buildu 25
Výhrady 3 (účinnost podmínek) a 6 (hlášení podpory u odstoupení) mezitím vyřešila šablona: podmínky 2.8 platí od 27. 1. 2027 a manifest hlášení uvádí. Zbývá:
- **4. Úložiště v prohlížeči.** Rozepsaná zakázka (`rozpracovana-zakazka`) může obsahovat označení koncového zákazníka a popis v manifestu to neříká. Doplnění mění zásady. **Majitel:** schválit.
- **5. Lhůta k odstoupení.** Formulář už uvádí „Datum objednání předplatného“. Čl. 4 podmínek dál říká jen „ode dne jejího uzavření“, bez upřesnění, že u předplatného jde o den objednávky nebo nákupu. **Šablona:** zvážit doplnění.

_Schvaluje se přes ARGA (simtegen_approve_spec) nebo na mini PC._