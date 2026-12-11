# Funnel-javaslatok és folyamatos fejlesztés (2026-12-11)

Alap: AC kampánystatisztika (`level-fejlesztesi-javaslatok.md`) + a W03 belépők összevetése a foglaló app foglalásaival (csak összesítve; e-mail címek nem kerültek a repóba).

## A legfontosabb mérés: mikor foglalnak a W03 belépői?
5 067 belépő (akik legalább 30 napja léptek be). Ebből 30 napon belül foglalt **818 (16,1%)**:

| Mikor foglalt a belépés után | Fő | Megjegyzés |
|---|---|---|
| 0–1 nap | **768** | szinte mind ugyanabban a munkamenetben, amiben bekerült (a foglalás maga teszi a közös listára) – **nem a levél hozta** |
| 2–3 nap (2. levél körül) | 13 | |
| 4 nap (3. levél) | 8 | |
| 5–11 nap (4. levél) | 9 | |
| 12–30 nap (5. levél után) | 20 | |
| 30 nap után | 49 | |

**Következtetések**
1. **A sorozat valódi hozzáadott foglalása kb. 50 fő / 5 000 (≈1%)** 30 napon belül. A levelek inkább bizalomépítők, mint konvertálók.
2. **A már foglalók is megkapják az 1–3. „foglalj időpontot” levelet** – a foglalás-ellenőrzés csak a 3. levél után van. Ez kb. 770 embert érint 3 hónap alatt, és valószínűleg ez a 2. levél utáni magas leiratkozás egyik oka.
3. A 30 napon túli 49 foglalás azt jelzi, hogy a döntés hosszú: **hosszabb, ritkább, értéket adó utánkövetés** kell, nem sűrű „ne maradj le”.

## 1. Felépítés (W03 új változat – az átállás UTÁN, A/B-vel)
- **Két belépési út:** (a) aki már foglalt → *nem* nurture-t kap, hanem „felkészülés a vizsgálatra” sorozatot (mit hozzon, mi történik, parkolás, orvos bemutatása) – ez csökkenti a lemondást/no-show-t; (b) aki nem foglalt → nurture.
- **Foglalás-ellenőrzés minden levél előtt** (MailerLite feltétel: `szem_allapot_idopont_foglalva` csoport), nem csak a 3. után.
- **Ritmus:** 0., 2., 5., 10., 20., 35. nap, utána havi hírlevél. Az első héten max. 3 levél.
- **Kvíz-eredmény szerinti ágak:** lézer / lencse / ICLR / nem alkalmas – a kvízválaszok mostantól átmennek (`kviz_*` mezők), így a 44+ korcsoport lencsecsere-tartalmat, a 18–44 lézert kap. Egy általános üzenet helyett relevancia.
- **„Nem alkalmas” eredmény:** külön, rövid, segítő sorozat (miért, mi a következő lépés, kontrollvizsgálat) – most ők is „foglalj műtétre” leveleket kapnak.

## 2. Tartalom
- **Egy levél = egy üzenet = egy gomb.** A 2. levél (5 tény) túl sok; kattintás 4%.
- **Kifogáskezelés témánként:** fáj-e, mennyi idő a felépülés, mennyibe kerül / részletfizetés, mi van ha nem vagyok alkalmas, garancia (10 év újrakezelés). Mindegyik egy rövid levél.
- **Bizalom (csapatszinten – előre nem tudjuk, ki operál):**
  - *A csapat:* „Ismerd meg orvosainkat” – a teljes sebészcsapat röviden (tapasztalat, beavatkozásszám, szakterület), nem egy kiválasztott orvos.
  - *A folyamat:* „Így zajlik a nap” – érkezéstől hazamenetelig, fotókkal a klinikáról; videó a YouTube-csatornáról.
  - *A technológia:* milyen lézer / lencse, miért biztonságos, egyszerű nyelven.
  - *Páciens-történetek:* hozzájárulással, kor és kezelés szerint (18–44 lézer, 44+ lencse) – a kvíz-korcsoport alapján a hozzá illőt kapja.
  - *Számok és garancia:* évente hány beavatkozás, 10 év újrakezelési garancia, Google-értékelés átlag és darabszám.
  - *GYIK-levelek:* fáj-e, mennyi a felépülés, mikor vezethetek, mikor sportolhatok – egy levél, egy kérdés.
  - *„Kérdezd az orvost”:* válaszolj a levélre, és egy orvosunk válaszol – csapatszinten, nem név szerint.
- **Ár-transzparencia:** az alkalmassági vizsgálat ára és időtartama már az 1. levélben.
- **Személyes hang:** a sorozat végén „a recepcióról” küldött, sima szöveges levél („Szívesen segítek időpontot találni – válaszolj erre a levélre”). Az ilyen levelek jellemzően jobb válaszarányt hoznak.
- **Tárgysorok:** kérdés vagy konkrétum („Mennyi ideig tart a lézeres látásjavítás?”), nem általános („Ne maradj le”). A 4–5. levél tárgya most azonos.
- **Megszólítás:** „Kedves {$name}!” – a név most már átmegy.

## 3. Grafika
- **Mobil először:** a 650 px-es, szöveget tartalmazó képek mobilon olvashatatlanok; szöveg ne legyen képben (spam-pontszám és akadálymentesség miatt sem).
- **Kevesebb, kisebb kép:** néhány kép 1–2 MB volt; e-mailben 100–200 KB körüli cél. Lassan töltődő levél = gyengébb kattintás.
- **Gomb a hajtás felett**, kontrasztos színnel, egyértelmű felirattal („Időpontot foglalok – 1,5 óra, X Ft”).
- **Egységes sablon két változatban** (szemészet / plasztika) – ez a mostani építésben már így készül.
- **Sötét mód:** átlátszó PNG-logó helyett fehér hátteres változat vagy sötét-mód-barát logó.

## 4. Mérés és hiányzó eszközök
| Hiányzik | Mire kell | Javaslat |
|---|---|---|
| UTM minden levél-linken | a Hubban látszódjon, melyik levél hozott foglalást | `utm_source=mailerlite&utm_medium=email&utm_campaign=<workflow>&utm_content=<levél>` |
| Foglalás → MailerLite visszajelzés | konverzió levelenként | a foglaló app már írja a `szem_allapot_idopont_foglalva` csoportot; a Hub számolja a levél→foglalás arányt |
| Megjelent-e a vizsgálaton (Dokirex) | valódi konverzió, no-show | Dokirex-státusz → MailerLite mező (`vizsgalat_megjelent`) |
| Műtét megtörtént (Dokirex) | „Sikeres műtét” sorozat újraindítása, Google-értékelés kérése, ajánlói program | Dokirex → csoport (`szem_mutet_*_sikeres` már létezik) |
| A/B teszt | tárgysor, küldési idő | MailerLite workflow-ban A/B ág |
| Leiratkozási ok | miért mennek el | leiratkozó oldal kérdéssel; témánkénti leiratkozás (szemészet/plasztika) |
| SMS-emlékeztető | no-show csökkentése | később, a foglaló app küldje (Resend mellé SMS-szolgáltató) |

## 5. Folyamatos fejlesztés MCP-vel
- **Ma már működik:** a MailerLite API (Composio-n át) – csoportok, mezők, feliratkozók, kampány- és automatizmus-statisztika olvasása; a foglaló app adatbázisa (Lovable); a Hub.
- **Nem működik API-n:** automatizmus létrehozása/szerkesztése – ezt továbbra is Chrome-ból vagy kézzel kell.
- **Javasolt havi ciklus (Claude futtatja, ember jóváhagyja):**
  1. Adatgyűjtés: MailerLite levélstatisztika + foglaló app foglalásai + Dokirex megjelenés + Hub forrásadatok.
  2. Elemzés: levelenkénti megnyitás/kattintás/leiratkozás, levél→foglalás arány, kvíz-eredmény szerinti konverzió, időzítés.
  3. Insightok a foglaló appból: melyik kezelés/orvos/időpont iránt nő a kereslet, mely kérdéseknél esnek ki a kvízben, milyen „honnan hallott rólunk” válaszok jönnek → ezekből levéltéma és USP.
  4. 1–3 konkrét módosítási javaslat (új tárgysor, új levél, ág) + A/B terv.
  5. Jóváhagyás után: szöveg és blokkterv elkészítése, Chrome-os vagy kézi beépítés, majd a következő hónapban mérés.
- Ehhez érdemes egy ütemezett, havi feladatot beállítani, ami a fenti riportot elkészíti.


## Visszahívás mint második konverzió (2026-12-11)
Az appban már nem csak időpontot lehet foglalni, hanem visszahívást is kérni. Ez a bizonytalanabb érdeklődőnek alacsonyabb küszöb, ezért a levelekben is meg kell jelennie.
- **Konverzió = foglalás VAGY visszahívás-kérés.** Mérésnél (Hub, havi riport) a kettőt külön is és együtt is nézzük.
- **Minden levélben két út:** fő gomb a foglalásra, alatta szöveges link a visszahívásra. A visszahívás az ár- és félelem-témájú leveleknél (W03-4, W03-5) kerülhet előre, ha az A/B teszt ezt igazolja.
- **Visszahívást kérők útja:** kilépnek a nurture-ből (W03 feltétel), és csak egy rövid „hamarosan hívunk” levelet kapnak (javaslat, új workflow): mit kérdezünk majd, mire készüljön, a recepció telefonszáma. Ha 3 munkanapon belül nem lett foglalás, a recepció feladatlistájára kerül, nem újabb marketinglevél jön.
- **Plasztika:** a W11 „Visszahívást kérek” gombjai eddig a szemészeti lassjol.hu-ra mutattak; most a `/idopont/plasztika?mod=visszahivas` oldalra visznek. A plasztikai visszahívásnak még nincs külön MailerLite-csoportja – ha a W11-ben is ki akarjuk léptetni őket, az appban kell egy `pla_allapot_visszahivas` csoport.
