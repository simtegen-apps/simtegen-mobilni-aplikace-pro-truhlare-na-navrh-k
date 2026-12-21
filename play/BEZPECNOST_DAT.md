# Google Play — co vyplnit v Play Console

GENEROVANÝ SOUBOR z data-manifest.json (`python vykresli_aplikaci.py`) — needituj ručně.
Kde je `<adresa>`, doplň adresu produktu (vlastní doména, nebo `<repo>.pages.dev`).

## 1. Hlavní záznam v obchodě (Main store listing)

Workflow Vydání ho nahrává sám, jakmile má servisní účet. Ručně jen poprvé, nebo bez něj:

- **Název aplikace:** Kusovník: seznam dílů skříněk
- **Krátký popis:** Návrh kuchyní u zákazníka a kusovník desek pro nářezové centrum.
- **Kategorie:** Firmy (`BUSINESS`) — v Play Console: Nastavení obchodu
- **Kontaktní e-mail:** support@simtegen.com
- **Web:** `<adresa>`
- **Úplný popis:**

```
Kusovník pro truhláře je aplikace pro truhláře a výrobce kuchyní na míru, kteří měří přímo u zákazníka v telefonu nebo tabletu.

Co aplikace dělá:
• Zadáte rozměry stěn, oken a dveří a na stěny postavíte skříňky — spodní, horní, vysoké i rohové.
• Výkres stěny ukazuje skříňky, okna a dveře v měřítku.
• Aplikace upozorní, když se skříňky překrývají nebo zasahují do okna.
• Jedním klepnutím vznikne kusovník dílů — boky, dna, víka nebo traverzy, police, záda, dvířka a čela zásuvek — podle konstrukčního standardu vaší dílny (tloušťka desky, záda v drážce nebo nasazená, spáry, olepení hran). Součástí je orientační odhad počtu desek.
• Kusovník stáhnete jako soubor CSV pro nářezové centrum.
• Aplikaci můžete používat česky nebo anglicky; kusovník stáhnete i jako anglické CSV se stejnými rozměry.
• Zakázky zůstávají ve vašem účtu: měření dopracujete v dílně na počítači a starší zakázku zkopírujete jako šablonu pro novou.

Než se zaregistrujete, můžete si aplikaci projít tlačítkem Vyzkoušet ukázku: dostanete dočasný účet s vymyšlenou kuchyní a kusovníkem, který za 24 hodin zmizí.

Přihlašujete se jednorázovým odkazem z e-mailu, bez hesla. Data jsou uložena v EU; v aplikaci si je kdykoli stáhnete nebo účet se všemi daty smažete.

Jak se platí: zkušební doba 14 dní je zdarma, bez platební karty a bez závazku. Potom se aplikace platí předplatným, které si koupíte přímo v aplikaci přes Google Play. Cenu a délku období předplatného uvidíte v aplikaci před nákupem. Předplatné se obnovuje automaticky a zrušíte ho kdykoli v Google Play.

Rozměry v kusovníku před odesláním do nářezového centra vždy zkontrolujte.
```

## 2. Zásady ochrany soukromí (Privacy policy)

`<adresa>/privacy.html`

## 3. Bezpečnost údajů (Data safety)

Vyplní se sama: workflow Vydání ji s každým vydáním posílá Googlu (`bezpecnost_dat.csv`). Níž je totéž ke kontrole.

1. *Shromažďuje nebo sdílí aplikace některý z požadovaných typů uživatelských údajů?* **Ano**
2. *Jsou všechny shromážděné údaje šifrovány při přenosu?* **Ano** (jen HTTPS)
3. *Poskytujete uživatelům způsob, jak požádat o smazání údajů?* **Ano** — v aplikaci Účet → Smazat účet a všechna data; popis na webu.
4. *Metoda vytvoření účtu:* **Uživatelské jméno a další ověření** (e-mail + jednorázový odkaz, bez hesla). Odkaz na smazání účtu: `<adresa>/smazani-uctu.html`

**Sdílení: u žádného typu Ne.** Cloudflare (hosting, databáze), Resend (e-maily) a GitHub (evidence hlášení, šifrovaně) zpracovávají údaje pro nás — Google je za sdílení nepočítá.
**Zpracování dočasné (ephemeral): Ne** — údaje se ukládají.

| Kategorie | Typ údajů | Shromažďováno | Povinné? | Účely | Odkud (manifest) |
|---|---|---|---|---|---|
| Osobní údaje (Personal info) | E-mailová adresa (Email address) | Ano | povinné | Správa účtu (Account management), Komunikace vývojáře (Developer communications), Prevence podvodů, zabezpečení a dodržování předpisů (Fraud prevention, security, and compliance) | uzivatele, prihlasovaci_odkazy |
| Osobní údaje (Personal info) | Jméno (Name) | Ano | povinné | Funkce aplikace (App functionality), Správa účtu (Account management), Komunikace vývojáře (Developer communications) | objednavky, odstoupeni |
| Osobní údaje (Personal info) | Adresa (Address) | Ano | povinné | Funkce aplikace (App functionality), Správa účtu (Account management) | objednavky |
| Osobní údaje (Personal info) | ID uživatelů (User IDs) | Ano | povinné | Funkce aplikace (App functionality), Správa účtu (Account management), Komunikace vývojáře (Developer communications) | uzivatele, zkusebni_doba, upominky, ukazkova_data, odstoupeni |
| Osobní údaje (Personal info) | Jiné informace (Other info) | Ano | povinné | Funkce aplikace (App functionality) | zakazky |
| Finanční údaje (Financial info) | Historie nákupů (Purchase history) | Ano | povinné | Funkce aplikace (App functionality), Správa účtu (Account management) | predplatne, platby, objednavky, play_nakupy |
| Zprávy (Messages) | Jiné zprávy v aplikaci (Other in-app messages) | Ano | volitelné | Funkce aplikace (App functionality), Komunikace vývojáře (Developer communications) | hlaseni, hlášení chyb (tlačítko Nahlásit chybu) |
| Aktivita v aplikaci (App activity) | Jiný obsah vytvořený uživatelem (Other user-generated content) | Ano | povinné | Funkce aplikace (App functionality) | standardy, materialy, zakazky, steny, skrinky, kusovniky |
| Aktivita v aplikaci (App activity) | Interakce s aplikací (App interactions) | Ano | volitelné | Analýza (Analytics) | zdroj příchodu (odkaz z kampaně), důvody, proč zákazníci nepokračují (souhrnně, bez vazby na osobu) |
| Informace o aplikaci a výkonu (App info and performance) | Diagnostika (Diagnostics) | Ano | povinné | Funkce aplikace (App functionality), Komunikace vývojáře (Developer communications), Analýza (Analytics) | hlášení chyb (tlačítko Nahlásit chybu), počty chyb aplikace (souhrnně, bez vazby na osobu) |

## 4. Obsah aplikace — ostatní prohlášení (App content)

Reklamy, cílové publikum, státní aplikaci, finanční funkce, zdraví, inzertní ID a dotazník hodnocení obsahu (IARC) vyplň podle `obchod/PRVNI_VYDANI.md` z artefaktu workflow Vydání (strojově `obchod/play_console.json`). Odpovědi tam vznikají z konkrétního sestavení (jestli aplikace prodává předplatné přes Google Play — pak je nákup digitálního zboží **Ano**, jestli balíček žádá inzertní ID, jakou má kategorii), proto se tady neopakují.
- **Přístup k aplikaci (App access):** Všechny funkce nebo jejich část jsou omezené → Přidat pokyny. Název: `Ukázka`; uživatelské jméno a heslo nevyplňuj; do „Další informace“ vlož:

```
No login credentials are needed. On the start screen tap "Vyzkoušet ukázku" (Try the demo): the app creates a temporary account with sample data and all paid features unlocked; it is deleted after 24 hours. Sign-in for real customers is by a one-time link sent to their e-mail (no password). Purchases are disabled in the demo account; the subscription offer and its terms are shown there.
```
