# ActiveCampaign → MailerLite átállás – terv és roadmap

Állapot: **tervezet, jóváhagyásra** · Készült: 2026-12-09 · Hatókör: az összes ActiveCampaign (AC) automatizmus, levél, névjegy és a foglaló app AC-szinkronja.

Források (csak olvasás, semmit nem módosítottunk):
- Data Hub adatbázis (Saint James Insights, Lovable/Supabase): `dim_ac_automation`, `dim_ac_campaign`, `dim_ac_message`, `fact_ac_contact`, `fact_ac_contact_automation` – **utolsó betöltés: 2026-10-28** (azóta az `ingest-ac` nem frissített, lásd 1.3).
- Foglaló app (Saint James ALkalmassági, `4e4a2d01-…`): `supabase/functions/sync-activecampaign/{index,routing,tags}.ts`, `integration_settings` (`ac_*` kulcsok).

---

## 0. Röviden

| | |
|---|---|
| **Mit viszünk át** | 20 aktív AC-automatizmusból **~12 MailerLite-workflow** lesz (a 9 orvosonkénti „Sikeres műtét” 2-re vonható össze), kb. **60–70 egyedi levél**. A 28 inaktív automatizmust nem építjük újra, csak archiváljuk a leveleiket. |
| **Mit nem** | Egészségügyi jellegű címkék (terhesség, tompalátó, közel-/távollátó, dioptria), kemény visszapattanók, leiratkozottak, AC-specifikus CRM/deal/SMS-elemek. |
| **Hogyan** | Három sáv párhuzamosan: **API-sáv** (csoportok, mezők, névjegy-import, ellenőrzés), **böngésző-sáv** (Claude in Chrome kattintja össze a workflow-kat és a leveleket „építőkártyák” alapján), **kód-sáv** (a foglaló app `sync-mailerlite` függvénye, átmenetileg kettős írással). |
| **Autopilot-határ** | Claude **épít, de nem élesít**: minden workflow „inaktív/vázlat” állapotban készül, az aktiválást és az első éles küldést ember hagyja jóvá. |
| **Időterv** | Előkészítés dec. 10–18. → 1. hullám építése dec. 21–23. → ünnepi befagyasztás → mindhárom hullám építése és tesztje (inaktív), app-kód kész jan. 5–23. → **DNS a végén**, utána élesítés jan. 26-tól → AC kifuttatása és lemondása február–március. |

---

## 1. Kiinduló állapot

### 1.1 Számok
- Névjegyek: **28 240**, ebből kemény visszapattanó **856**, az elmúlt 24 hónapban létrehozott **12 421**, az elmúlt 12 hónapban frissített **15 353**.
- Automatizmusok: **48** (20 aktív, 28 inaktív), automatizmus-tagság: ~50 000.
- Automatizmusokhoz kötött kampány (levélpéldány): **312**; tárolt levél-sablon (HTML): **441**.
- AC fiók: `stjameshospital.api-us1.com`.

### 1.2 A foglaló app mit ír ma az AC-be (`sync-activecampaign`)
| Esemény | AC lista | AC címke | AC mezők |
|---|---|---|---|
| Kvíz kitöltés | `19` (`ac_list_id`) + közös `18` | eredmény címke: *Lencsecsere / Lézerműtét / ICLR kezelés / Lézer + Lencse kombináció / Nem alkalmas* | eredmény (`ac_field_result` – most üres), UTM Source/Medium/Campaign/Content/Term, Click ID típus, Landing oldal |
| Foglalás (kész) | `31` (`ac_booking_list_id`) + közös `18` | `Időpontfoglalás` + állapot: `Időpont foglalva` | kezelés (`43`), időpont dátuma (`42`, Y-m-d), orvos (`44`), UTM-ek |
| Foglalás – visszahívást kért | `31` + `18` | `Visszahívást kért` | mint fent |
| Foglalás – elküldte, nem foglalt | `31` + `18` | `Visszahívást kért` + `Küldés után nem foglalt` | mint fent |
| Félbehagyott foglalás (csak elérhetőség) | `18` (`ac_abandoned_list_id`) | `Félbehagyott foglalás` | UTM-ek |
| Plasztika (`business_line = eszteika_plasztika`) | csak saját plasztikai lista (most **nincs beállítva** → kimarad) | saját címke | – |
| Esztétika (`specialty = esztetika`) | **soha nem megy AC-be** | – | – |
| Admin CRM: hívási státusz | – | – | `Hívási státusz` |

Állapotváltáskor a függvény címkéket is **eltávolít** (pl. foglaláskor leveszi a `Félbehagyott foglalás`, `Visszahívást kért`, `Küldés után nem foglalt` címkét). Ezt a logikát MailerLite-csoportokra kell lefordítani (lásd 5.).

### 1.3 Adatfrissesség – első teendő
A Hub AC-adatai **2026-10-28 óta nem frissülnek** (minden automatizmusnál 0 belépő az utolsó 30 napban – ez nem valós, hanem a betöltés áll). A tervezett leltár ezért a 10-28-i állapotot tükrözi. Mielőtt bármit építünk, **friss leltár kell közvetlenül az AC-ből** (2.1 / F0 fázis), mert:
- a Hubban nincs meg az automatizmusok **szerkezete** (trigger, várakozás, feltétel, cél) – csak a lépésszám;
- sok automatizmus-levélnél (pl. *Sikeres Műtét*, *Lassjol-Új-Páciens-Flow*) a Hub nem töltötte be a levél tárgyát/HTML-jét.

---

## 2. Mit tud a MailerLite – mi megy API-val, mi csak kattintással

| Feladat | API (autopilot, felhőből) | Böngésző (Claude in Chrome) | Megjegyzés |
|---|---|---|---|
| Csoportok létrehozása | ✅ | – | AC lista **és** címke → ML csoport |
| Egyedi mezők létrehozása | ✅ | – | szöveg / szám / dátum típus |
| Névjegyek importja, csoportba tétele | ✅ (tömeges import) | (CSV-import is) | csak hozzájárulással rendelkezők |
| Automatizmus (workflow) **létrehozása** | ❌ (az API csak listáz/olvas) | ✅ | ezért kell a böngésző-sáv |
| Workflow-levél szerkesztése | ❌ | ✅ | egyedi HTML-szerkesztő a magasabb csomagokban – **csomag ellenőrizendő** |
| Workflow ellenőrzése (lépések, állapot) | ✅ olvasás | ✅ | az elkészült workflow-t API-val visszaolvassuk és összevetjük a kártyával |
| Feladó, domain-hitelesítés (SPF/DKIM/DMARC) | ❌ | ✅ + DNS | DNS-t a domain kezelője állítja |
| Webhook (feliratkozás, leiratkozás, visszapattanás → app/Hub) | ✅ | – | a Hub-riasztásokhoz |

**Fogalmi leképezés**

| ActiveCampaign | MailerLite | Átírási szabály |
|---|---|---|
| Lista | Csoport | `AC-lista: Kvíz` → csoport `kviz` |
| Címke (tag) | Csoport | címke hozzáadás = csoportba tétel, címke törlés = csoportból kivétel |
| Egyedi mező (`%PERS_…%`) | Egyedi mező (`{$mezo_kulcs}`) | lásd 5.2 |
| Trigger: „feliratkozik listára” / „címkét kap” | Trigger: „csatlakozik csoporthoz” | |
| Trigger: „mező megváltozik” | Trigger: „mező frissül” | |
| Trigger: „dátum alapján” | Trigger: „dátum pontos egyezése” / „évforduló” | foglalás előtti emlékeztetőhöz |
| Wait (idő) | Késleltetés | |
| Wait until (feltételig) | Feltétel + késleltetés ciklus, vagy „várakozás adott napig/időpontig” | nincs 1:1 megfelelő – kártyán egyedileg |
| If/Else | Feltétel (igen/nem ág) | csoporttagság, mező, levélaktivitás |
| Goal (cél, kiugrás) | Feltétel + „ugrás lépésre” / külön leállító workflow | nincs 1:1 megfelelő |
| Add/Remove tag | Csoporthoz ad / csoportból kivesz | |
| Split test | A/B osztás | |
| SMS, deal, CRM-feladat, webhook-lépés | **nincs** | kiváltás: app/Hub oldalon vagy elhagyás |
| `%FIRSTNAME%`, `%EMAIL%` | `{$name}`, `{$email}` | |
| `%UNSUBSCRIBELINK%` | `{$unsubscribe}` | kötelező minden levélben |
| `%WEBCOPY%` | `{$url}` | |

---

## 3. Automatizmus-leltár és döntés

Jelölés: **Á** = átvisszük, **Ö** = összevonva visszük át, **A** = archiváljuk (nem építjük újra, a levelek HTML-jét mentjük), **?** = döntés kell.

### 3.0 Valós forgalom – friss AC-adat (2026-12-10)

Az „aktív” státusz nem jelenti, hogy az automatizmusba még bárki belép. Az AC API szerint az elmúlt 3 hónapban (szept. 10. – dec. 10.) **csak 6 automatizmusba lépett be bárki**:

| AC ID | Név | Utolsó belépés | Belépők 3 hó alatt | Új hullámbesorolás |
|---|---|---|---|---|
| 95 | Lassjol-Új-Páciens-Flow | 2026-12-10 | **3 297** | **1. hullám – első** |
| 105 | Online időpontfoglalás | 2026-12-10 | 835 | **1. hullám** |
| 103 | Szemészeti tájékoztató | 2026-12-10 | 75 | **1. hullám** |
| 98 | St James-Plasztika-Flow | 2026-10-25 | 159 | 1. hullám (plasztika) |
| 102 | Plasztika-Referenciák feliratkozó flow | 2026-12-06 | 39 | 1. hullám (plasztika) |
| 92 | Automation for reading "Mellplasztika" | 2026-11-25 | 12 | levél nélküli – ML-ben csoport/űrlap kérdése |

Alvó automatizmusok (utolsó belépés): 97 (2026-03), **72 kvíz-visszajelző (2025-10-04)**, 88 (2025-10), Sikeres műtét-sorozatok (2024-09 – 2025-06), 83 (2024-08), 10 lézeres remarketing (2023-04), 59 és 91 (soha). Ezeket **nem kell az átálláshoz megépíteni**; ha újra kellenek, a 2. hullámban, tudatos döntéssel.

**Fontos:** a 72-es (kvíz-visszajelző) levelei egészségügyi adatok szerint ágaznak el (várandósság, tompalátás, dioptria, életkor). Ha valaha újraépítjük, csak a kvíz-eredmény mezőre (`kviz_eredmeny`) épülhet, egészségügyi címkékre nem.

A teljes folyamatleírás: `docs/mailerlite/ac-folyamatok.md`.

### 3.1 Aktív automatizmusok (AC státusz = 1)

| # | AC ID | Név | Tagok | Lépés | Levél | Döntés | Hullám | ML-workflow |
|---|---|---|---|---|---|---|---|---|
| 1 | 72 | Vizsgálat visszajelző email 2023. március | 12 527 | 33 | 19 | **Á** | 1 | `W01 Kvíz-eredmény visszajelzés` (feltétel a kvíz-eredmény mezőre, ágankénti levél) |
| 2 | 105 | Online időpontfoglalás | 544 | 3 | 2 | **Á** | 1 | `W02 Online foglalás visszaigazolás` |
| 3 | 95 | Lassjol-Új-Páciens-Flow | 4 242 | 17 | 5 | **Á** | 1 | `W03 Új páciens nurture` |
| 4 | 97 | Lassjol-mar-volt-vizsgalaton-Flow | 41 | 15 | 10 | **Á** | 1 | `W04 Már volt vizsgálaton` |
| 5 | 83 | Ő fog jelentkezni | 508 | 2 | 1 | **Á** | 1 | `W05 Ő fog jelentkezni` |
| 6 | 88 | vizsgálatra jelentkezők 2024.ősz | 2 437 | 2 | 1 | **?** (szezonális – beolvad W01-be?) | 1 | – |
| 7 | 45, 76, 77, 78 | Sikeres Műtét (Lézer) + KRISTÓF / Erika / Lóri | 392+138+47+40 | 5–6 | 4 ×4 | **Ö** | 2 | `W06 Sikeres műtét – Lézer` (orvos mező szerinti feltétel az aláíráshoz/levélhez) |
| 8 | 46, 79, 80, 81, 82 | Sikeres Műtét (Lencse) + Kristóf / Erika / Éva / Lóri | 207+59+3+11+19 | 5–6 | 5 ×5 | **Ö** | 2 | `W07 Sikeres műtét – Lencse` |
| 9 | 91 | értékeljen minket | 0 | – | 1 | **Á** (W06/W07 végére fűzve) | 2 | része W06/W07-nek |
| 10 | 103 | Szemészeti tájékoztató | 121 | 1 | 1 | **Á** | 2 | `W08 Szemészeti tájékoztató` |
| 11 | 10 | Lézeres remarketing | 688 | 38 | 9 | **Á** | 3 | `W09 Remarketing – Lézer` |
| 12 | 59 | Lencsés remarketing | 0 | – | 12 | **?** – a levelek nagy része a lézeres sorozat másolata (tárgyak: „lézeres látásjavítás…”) → **tartalmi javítás kell** | 3 | `W10 Remarketing – Lencse` |
| 13 | 98 | St James-Plasztika-Flow | 943 | 20 | 14 | **Á** (plasztika külön csoportokkal) – **figyelem:** az 1. levél tárgya „…élesebb látáshoz”, ellenőrizendő | 3 | `W11 Plasztika nurture` |
| 14 | 102 | Saint James – Plasztika – Referenciák feliratkozó flow | 89 | 3 | 2 | **Á** | 3 | `W12 Plasztika referenciák` |
| 15 | 92 | Automation for reading "Mellplasztika" | 5 347 | 0 | 0 | **?** – levél nélküli, valószínűleg űrlap-/címkéző automatizmus | 3 | – |

> A 7–8. sorban 9 AC-automatizmus 2 ML-workflow-vá válik: a levelek orvosonként csak az aláírásban/megszólításban térnek el (ellenőrizendő a friss leltárban). Ehhez az **orvos** mező (`orvos`) kell a feliratkozón, amit a foglaló app már ma is küld (`ac_booking_field_doctor`).

### 3.2 Inaktív automatizmusok (AC státusz = 2) – archiválás

Nem építjük újra, de a leveleiket HTML-ben elmentjük (`docs/mailerlite/archiv/`), hogy később felhasználhatók legyenek.

| AC ID | Név | Tagok | Levél | Megjegyzés |
|---|---|---|---|---|
| 9 | Online teszt form – Vizsgálatra NEM jelentkezők **EZT HASZNÁLJUK** | 7 091 | 12 | **? – a neve szerint használt, de inaktív.** Ellenőrizni kell, nem ez-e a valódi fő flow. |
| 5 | Vizsgálatra jelentkező űrlap kitöltések **EZT HASZNÁLJUK** | 6 197 | 11 | **? – mint fent** |
| 75 | Vizsgálatra jelentkezés teszt szegmentáció Funnel 2023 – **Ne kapcsold ki!** | 3 024 | 1 | **? – mint fent** |
| 71 | Online teszt/vizsgálat kitöltés visszajelző email 2023 | 6 742 | 8 | valószínűleg a 72 elődje |
| 86 | Webinárium I. | 371 | 5 | |
| 42, 44, 93, 84 | Nem foglalt műtét időpontot (Lézer / Lencse / copy), Műtétre nem kért időpontot | 33 / 0 / 0 / 0 | 3–5 | tartalmilag hasznos lehet egy jövőbeli „műtétre nem foglalt” workflow-hoz |
| 22 | Lencsés remarketing (régi) | 17 | 5 | |
| 34, 35, 8 | Online teszt form ÚJ…, saintjameshungary.hu vizsgálatra jelentkezés 2023 – Nem kell!, Online teszt és vizsgálatra jelentkezés… | 16 / 64 / 2 | 19 / 15 / 8 | |
| 41, 51, 49 | Nem jött vizsgálatra, SMS nem jött vizsgálatra, SMS emlékeztető | 1 / 0 / 0 | 3 / 0 / 0 | SMS-t az ML nem küld |
| 7, 55, 56, 58, 73, 74, 87, 89, 90, 96 | Tompalátó, FB Custom Audience (×2), hibás szám, Regisztrációk (×2), Automation 35/37/43, Calculator | 0 | 0–3 | |

---

## 4. Adatvédelmi szabályok (kötelező, minden fázisra)

1. **Egészségügyi jellegű címkék nem kerülnek át**: `nemterhes`, `terhes`, `tompalato`, `nemtompalato`, `kozellato`, `tavollato`, `Vizsgálat típusa`, dioptria-jellegű címkék (`CYL/AX …`, `75x105 Jobb BC…`), `lézerrealkalmas`, `lencsérealkalmas`. Ha egy workflow ezekre ágazik el, az ágat **kvíz-eredmény (érdeklődés)** alapú ágra cseréljük.
2. A **kvíz-eredmény / kezelés-érdeklődés** (Lézerműtét, Lencsecsere…) már ma is az AC-ben van; átvitele marketing-érdeklődésként javasolt, de **jogi jóváhagyás kell** (különleges adatkategória-e).
3. **Plasztika és szemészet szétválasztása megmarad**: plasztikai lead soha nem kerülhet szemészeti vagy közös csoportba (a `routing.ts` szabálya ML-ben is). **Esztétika továbbra sem megy** a levelezőrendszerbe.
4. Csak azokat a névjegyeket importáljuk, akiknek van érvényes hozzájárulása (hírlevél/űrlap), és **nem** leiratkozott, **nem** kemény visszapattanó.
5. MailerLite adatfeldolgozói szerződés (DPA) aláírása az első import **előtt**.
6. A Hubba továbbra sem kerül e-mail cím – csak hash (`email_hash`), mint ma.

---

### Egy fiók két üzletágra (döntés 2026-12-11)
A szemészet és a plasztika ugyanabból a MailerLite-fiókból megy, ugyanazzal a feladóval (`Saint James Látásjavító, Esztétikai és Plasztikai Központ` · `recepcio@stjameshospital.hu`, ahogy az AC-ban is). Az üzletágat a csoportok (`szem_…` / `pla_…`) és az `uzletag` mező választja szét. Következmények: (1) a leiratkozás fiókszintű – aki egy plasztikai levélből leiratkozik, szemészeti levelet sem kap többé; ha ez nem kívánt, a leiratkozó oldalon témánkénti (csoport alapú) beállítás kell, ezt élesítés előtt a MailerLite-ban meg kell nézni; (2) a feliratkozói limitbe a két üzletág együtt számít; (3) a hírlevél-kampányokat mindig üzletág-csoportra kell célozni, sosem „minden feliratkozó”-ra.

### Adatkezelő üzletáganként (D10 – eldöntve 2026-12-12)
**Döntés:** minden hírlevél és automatikus levél adatkezelője és küldője a **Saint James Eye Clinic Hungary Kft.**, mindhárom üzletágban; a MailerLite-szerződő fél és a DPA aláírója is ő. A láblécben ez a cégnév áll. Teendő: a két weboldal adatkezelési tájékoztatóját ehhez igazítani (Rella / jogász), és jogásszal megerősíteni, hogy a plasztikai és esztétikai leadek (számlázó: Saint James Aesthetic Kft.) marketingcélú kezelése így rendben van.
A korábbi helyzetleírás és javaslat (háttérként):
Helyzet (2026-12-11): a szemészetet a Saint James Eye Clinic Hungary Kft. üzemelteti (ÁSZF); a plasztikát egy külön esztétikai cég számlázza, de a szemészet munkatársai kezelik. Az AC-ban a lábléc 2025 közepéig „Saint James Hospital Hungary KFT.”, azóta „Saint James Vision & Aesthetic Center” volt – egyik sem a tényleges adatkezelő.
Javasolt megoldás (jogásszal/adatvédelmi tisztviselővel jóváhagyatva):
1. **Egy MailerLite-fiók**, a szerződő fél (és a MailerLite DPA aláírója) az Eye Kft.
2. A két cég között **közös adatkezelői megállapodás (GDPR 26. cikk)**, vagy adatfeldolgozói szerződés (az Eye Kft. a plasztikai leadeket az esztétikai cég megbízásából kezeli).
3. **Két lábléc-sablon:** „Saint James alap – szemészet” (Eye Kft. neve, címe) és „Saint James alap – plasztika” (az esztétikai cég neve, címe). A W11/W12 a plasztikai sablont használja.
4. **Űrlapok:** a plasztikai űrlapok (foglaló app, referencia-feliratkozás) adatkezelési szövege az esztétikai céget nevezze meg adatkezelőként (vagy mindkettőt, ha közös adatkezelés).
5. Az adatkezelési tájékoztatók (lassjol.hu, saintjameshungary.hu) írják le a MailerLite-ot mint adatfeldolgozót és a két cég viszonyát.
Az esztétikai cég (ceginformacio.hu, 2026-12-11): **Saint James Aesthetic Kft.** (Saint James Aesthetic Korlátolt Felelősségű Társaság), 1034 Budapest, Bécsi út 68–84., cégjegyzékszám 01-09-434063, adószám 32624223-2-41, főtevékenység 8622 szakorvosi járóbeteg-ellátás.
A szemészeti cég (ÁSZF): **Saint James Eye Clinic Hungary Kft.**, 1034 Budapest, Bécsi út 68–84., cégjegyzékszám 01-09-439235.

### Teljes lefedettség – új workflow-k (döntés 2026-12-11: „kell minden”)
| Kártya | Mit fed le | Levél |
|---|---|---|
| W13a/b/c | visszahívás-visszaigazolás üzletáganként | 3 |
| W14a/b | plasztikai foglalás visszaigazolás + emlékeztető | 2 |
| W15a/b | esztétikai foglalás visszaigazolás + emlékeztető | 2 |
| W16 | esztétikai félbehagyott foglalás | 2 |
| W17 | esztétikai utókövetés (értékelés) + ismétlő kezelés emlékeztető | 2 |
| W18 | plasztikai félbehagyott foglalás | 1 |

Javítások ugyanekkor: W02a/b első lépése `uzletag = szemeszet` feltétel (a közös `idopont_datum` mező miatt), W11 kilép foglaláskor vagy visszahívás-kéréskor. A szemészeti félbehagyott foglalást a W03 fedi le (az app a `szem_lista_kozos`-ba is beteszi). Az új levelek szövege tervezet: tartalmi és jogi jóváhagyás kell.

### Esztétika a MailerLite-ban (döntés 2026-12-11)
Minden esztétikai lead (foglalás, félbehagyott foglalás, visszahívás) átmegy a MailerLite-ba, saját `esz_*` csoportokba, `uzletag = esztetika` mezővel. Esztétikai lead nem kerül `pla_*` vagy `szem_*` csoportba, így a plasztikai és szemészeti sorozatokat nem indítja el. Esztétikai sorozat még nincs – ha kell, külön kártyán tervezzük. Adatkezelő: a D10 szerint a Saint James Aesthetic Kft. (a számlázó cég), a plasztikával azonos lábléccel.

### Kvízválaszok (döntés 2026-12-10)
A megrendelő döntése: a kvízválaszok (korcsoport, tompalátás, távoli/közeli dioptria, szemüveghasználat, várandósság) átkerülnek a MailerLite `kviz_*` mezőibe. Ez egészségügyi adat (GDPR 9. cikk). Feltételek élesítés előtt: (1) a kvíz jelenlegi jelölőnégyzete csak „Elfogadom az adatkezelési tájékoztatóban foglaltakat” – a tájékoztatónak kifejezetten tartalmaznia kell, hogy a válaszokat e-mail-tájékoztatás személyre szabására a MailerLite-ban kezeljük, (2) aláírt MailerLite DPA, (3) a mezők csak automatizmus-feltételhez és szegmentáláshoz használhatók, levél szövegébe nem kerülnek.

## 5. MailerLite célszerkezet

### 5.1 Csoportok

Elnevezés: `<üzletág>_<típus>_<név>`, kisbetű, ékezet nélkül (szűrés és API miatt).

| ML csoport | Forrás (AC) | Ki teszi bele | Mit indít |
|---|---|---|---|
| `szem_lista_kviz` | lista 19 | app: kvíz kitöltés | W01 |
| `szem_lista_foglalas` | lista 31 | app: foglalás | W02 |
| `szem_lista_kozos` | lista 18 | app: minden szemészeti lead | – |
| `szem_allapot_idopont_foglalva` | címke *Időpont foglalva* | app | W02, kilépés a nurture-ből |
| `szem_allapot_visszahivas` | címke *Visszahívást kért* | app | – (CRM) |
| `szem_allapot_kuldes_utan_nem_foglalt` | címke *Küldés után nem foglalt* | app | W03 |
| `szem_allapot_felbehagyott` | címke *Félbehagyott foglalás* | app | W03 (vagy külön rövid sorozat) |
| `szem_erdeklodes_lezer` / `_lencse` / `_iclr` / `_kombinalt` / `_nem_alkalmas` | eredmény-címkék | app | W01 ágai, W09/W10 |
| `szem_flow_uj_paciens` | `uj-paciens-email-flow` | import + W01 vége | W03 |
| `szem_flow_volt_vizsgalaton` | (97 trigger – friss leltárból) | recepció/import | W04 |
| `szem_flow_o_fog_jelentkezni` | `ofogjelentkezni` | kézi | W05 |
| `szem_mutet_lezer_sikeres` | `sikeresmutetlezer*` (5 címke összevonva) | kézi / később Dokirex | W06 |
| `szem_mutet_lencse_sikeres` | `sikeresmutetlencse*` (6 címke összevonva) | kézi / később Dokirex | W07 |
| `szem_hirlevel` | `hirlevel` | import | kampánylevelek |
| `pla_lista_foglalas`, `pla_allapot_felbehagyott`, `pla_flow_nurture`, `pla_referenciak` | plasztikai listák/címkék | app (ha beállítják) / űrlap | W11, W12 |
| `rendszer_teszt` | – | csak tesztcímek | minden workflow tesztje |

### 5.2 Mezők

| ML mező kulcs | Típus | AC megfelelő | Forrás |
|---|---|---|---|
| `name`, `last_name`, `phone` | beépített | firstName, lastName, phone | app |
| `kviz_eredmeny` | szöveg | `ac_field_result` (ma üres!) + eredmény-címke | app |
| `kezeles` | szöveg | mező 43 | app |
| `idopont_datum` | **dátum** | mező 42 | app – erre épülhet „vizsgálat előtt 1 nappal” emlékeztető |
| `orvos` | szöveg | mező 44 | app – W06/W07 elágazása |
| `hivasi_statusz` | szöveg | *Hívási státusz* | app admin CRM |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `click_id_tipus`, `landing_oldal` | szöveg | UTM-mezők | app |
| `uzletag` | szöveg (`szemeszet` / `eszteika_plasztika`) | – | app |
| `ac_contact_id` | szám | AC contact id | import (visszakereshetőség, később törölhető) |

---

## 6. Végrehajtás autopilotban

### 6.1 A három sáv

```
                 ┌──────────────────────────────────────────────┐
 AC (forrás) ───►│ F0 Leltár-export (API, felhőből)             │──► docs/mailerlite/leltar/*.json
                 └──────────────────────────────────────────────┘
                                   │
                    ┌──────────────┼───────────────────────┐
                    ▼              ▼                       ▼
         API-sáv (felhő)   Böngésző-sáv (Chrome)     Kód-sáv (Lovable)
         csoportok, mezők  workflow + levelek        sync-mailerlite
         import, webhook   építőkártyák alapján      kettős írás → csak ML
         ellenőrző olvasás  INAKTÍV állapotban
                    └──────────────┬───────────────────────┘
                                   ▼
                     Emberi jóváhagyás → aktiválás
```

- **API-sáv** – ebből a munkamenetből fut (Composio MailerLite/ActiveCampaign kapcsolaton vagy API-kulccsal). Ide tartozik minden, amit a MailerLite API enged.
- **Böngésző-sáv** – **a saját gépeden**, a Claude in Chrome bővítménnyel, bejelentkezett MailerLite-fiókkal. Ez a felhős munkamenet nem tud a böngésződben kattintani; a Chrome-os Claude az itt elkészített **építőkártyákat** követi. (Alternatíva: Remote Control-lal a gépedet csatolni ehhez a munkamenethez.)
- **Kód-sáv** – Lovable-ben a foglaló appon; a promptokat itt készítjük elő, te küldöd el (vagy Lovable MCP-n keresztül, jóváhagyás után).

### 6.2 Építőkártya (minden workflow-hoz egy fájl)

Hely: `docs/mailerlite/kartyak/W01-kviz-eredmeny.md` stb. Az F0 leltárból generáljuk, ember átnézi, aztán a Chrome-os Claude ez alapján épít. Szerkezete:

```markdown
# W01 Kvíz-eredmény visszajelzés   (AC forrás: #72)
Állapot: [ ] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

## Beállítások
- Név: W01 Kvíz-eredmény visszajelzés
- Trigger: csatlakozik csoporthoz → szem_lista_kviz
- Ismételt belépés: nem
- Feladó: Saint James Szemészeti Központ <…@…>   Válaszcím: …

## Lépések
1. Feltétel: kviz_eredmeny = "Lézerműtét"
   - IGEN → 2a   NEM → 3
2a. Levél „Online alkalmassági teszt eredménye – lézer” (HTML: levelek/W01-2a.html)
   → Késleltetés 2 nap → …
...

## Levelek
| Lépés | Tárgy | Előnézeti szöveg | HTML-fájl | AC message_id |
|---|---|---|---|---|

## Ellenőrzés
- API-visszaolvasás: lépésszám = N, trigger csoport = szem_lista_kviz
- Tesztcím: rendszer_teszt csoport, mind az 5 eredménytípussal
```

A levelek HTML-jét az F0 exportból készítjük elő: AC merge tagek cseréje ML-re (2. fejezet táblázata), AC-követőlinkek és `%UNSUBSCRIBELINK%` cseréje, képek abszolút URL-re, feladó/láb egységesítése. Ha a csomag nem tartalmaz egyedi HTML-szerkesztőt, a Chrome-os Claude a drag-and-drop szerkesztőben szöveg+kép blokkokból építi újra (lassabb, ezért a csomagválasztás fontos – 9. fejezet).

### 6.3 Chrome-os indító prompt (sablon)

> Nyisd meg a MailerLite-ot (app.mailerlite.com) egy új lapon. Kövesd a mellékelt építőkártyát (`W01-…md`) lépésről lépésre: hozd létre a workflow-t a megadott néven, triggerrel és lépésekkel; minden levélnél a kártyán megadott tárgyat, előnézeti szöveget és HTML-t használd. **Ne aktiváld a workflow-t, ne küldj levelet, ne módosíts meglévő csoportot, feliratkozót vagy beállítást.** Ha egy lépés nem építhető meg pontosan úgy, ahogy a kártyán áll, állj meg és írd le, mi tér el. A végén készíts képernyőképet a workflow-ról, és írd ki a workflow azonosítóját az URL-ből.

Egy kártya = egy Chrome-futás. A futás után itt (API-sáv) visszaolvassuk a workflow-t, és pipáljuk a kártyát.

### 6.4 Biztonsági korlátok az autopilotra
- Claude **nem aktivál** workflow-t és **nem küld** kampányt; ezt mindig ember kapcsolja be.
- Névjegy-import csak a jóváhagyott, szűrt CSV-ből, először 20 fős tesztcsoporttal.
- Az AC-ben semmit nem törlünk/kapcsolunk ki, amíg a hozzá tartozó ML-workflow nem fut élesen legalább egy hétig.
- Minden lépés naplózva: a kártyák állapot-sora és a `docs/mailerlite/naplo.md`.

---

## 7. A foglaló app átállítása (kód-sáv)

1. **Új Edge Function `sync-mailerlite`** a meglévő mintájára, ugyanazokkal a tiszta függvényekkel:
   - `routing.ts` változatlan logika, de AC listák helyett ML csoport-ID-k (`ml_group_kviz`, `ml_group_foglalas`, `ml_group_kozos`, `ml_group_felbehagyott`, plasztikai változatok);
   - `tags.ts` → `groups.ts`: ugyanaz az állapotdöntés (`draft / booked / callback / submitted`), a „címke hozzáadás/eltávolítás” csoportba tétel/kivétel lesz;
   - feliratkozó upsert: `POST /api/subscribers` (e-mail, név, telefon, mezők, csoportok) – egy hívás, idempotens;
   - csoportból kivétel: `DELETE /api/subscribers/{id}/groups/{group_id}`;
   - `call_status` akció → `hivasi_statusz` mező;
   - meglévő tesztek átvétele (`esztetika.test.ts`, `specialties.test.ts`, `acTags.test.ts` → `mlGroups.test.ts`, `securityGates.test.ts`).
2. **Kapcsoló** az `integration_settings`-ben: `email_provider = ac | both | ml`. Átmenetben `both` (kettős írás), élesítés után `ml`.
3. **Új oszlopok** a `leads` táblán: `synced_to_ml boolean`, `ml_synced_at timestamptz` (a `synced_to_ac` marad a visszakövethetőségért).
4. Admin felület: *ActiveCampaign integráció* fül mellé *MailerLite integráció* (API-kulcs **titokként**, nem a táblában nyíltan; csoport- és mező-ID-k).
5. A Hub `ac_sync_gap` riasztásának ML-megfelelője (7. fejezet / Hub).

### 7.1 Később: foglalási levelek a foglaló appból (tranzakciós levelek)

Javaslat (2026-12-10): a foglalás-visszaigazolást és az időpont előtti emlékeztetőt hosszabb távon **a foglaló app küldje**, ne a MailerLite. Átmenetileg a W02a/W02b MailerLite-workflow viszi, az app új domainre költözése után váltunk.

**Miért jobb így**
- Az app ismeri a pontos **dátumot és órát**, az orvost, a kezelést, és a Dokirex-előjegyzés azonosítóját – a MailerLite csak a dátumot kapja.
- **Lemondás / áthelyezés** esetén az app azonnal tud módosító vagy lemondó levelet küldeni, és az emlékeztetőt a valós időpontra küldi (a MailerLite-ban ehhez minden változást szinkronizálni kellene).
- **Leiratkozás nem blokkolja:** aki a marketingről leiratkozik, a saját időpontjáról továbbra is kap értesítést (a foglalás teljesítéséhez szükséges levél, nem marketing). A MailerLite-ban a leiratkozott feliratkozó ezt sem kapná meg.
- A marketing (MailerLite) és a páciens-kommunikáció (app) jól elkülönül – adatvédelmi szempontból is tisztább.

**Mi kell hozzá (ma egyik sincs meg az appban – nincs levélküldés és nincs ütemezett feladat)**
1. Tranzakciós levélküldő szolgáltatás: **Resend** (javasolt, 2026-12-10 – a Lovable-nek beépített Resend-integrációja van, Supabase Edge Functionből egyszerű; alternatíva: MailerSend) + API-kulcs titokként. Az időzített küldés felső határát és az EU-s adatrégiót a beállításkor ellenőrizni.
2. **Domain-hitelesítés** (SPF/DKIM) az új küldő domainre – ez a DNS-lépés ide is bekerül, az app domain-költözésével együtt.
3. Edge Function: `send-booking-email` (visszaigazolás a `complete` után, lemondás/áthelyezés esetén módosító levél).
4. Ütemezett feladat (pg_cron, óránként): a holnapi időpontokra emlékeztető, egyszer küldve (`reminder_sent_at` oszlop a dupla küldés ellen).
5. Levélsablonok: a W02a/W02b HTML-je az alap (`docs/mailerlite/levelek/W02a-1.html`, `W02b-1.html`), a PDF-ek a saját tárhelyre.
6. Napló és hibakezelés (kézbesítési hiba → admin felületen látszik).

**Átállás:** az app-küldés élesítésének napján a W02a/W02b MailerLite-workflow-kat kikapcsoljuk – a kettő egyszerre soha ne fusson (dupla levél).

### Data Hub
- Új betöltő: `ingest-mailerlite` (csoportok, workflow-k, workflow-aktivitás, kampány-statisztika) → `dim_ml_*`, `fact_ml_*` táblák az AC-réteg mintájára, e-mail helyett hash-sel.
- A lead-életút nézetek (`lead_journey_ac` stb.) kapnak egy szolgáltató-független változatot (`lead_journey_email`), hogy a dashboard átálláskor ne törjön.
- A leállt `ingest-ac` cron javítása (vagy tudatos leállítása) – a régi AC-adatok archívumként maradnak.

---

## 8. Névjegy-migráció

1. **Export** AC-ből (API): e-mail, név, telefon, listatagság, címkék, a 5.2 mezői, státusz (aktív / leiratkozott / visszapattant), hozzájárulás forrása és dátuma.
2. **Szűrés**: kemény visszapattanó (856) és leiratkozott ki; egészségügyi címkék ki; csak 5.1-ben szereplő csoportokra képezzük le.
3. **Aktivitás szerinti döntés** (?): a 24 hónapnál régebben inaktív névjegyeket (kb. 13–15 ezer) javasolt **nem** importálni vagy csak egy újra-engedélyező kampány után – ez a kézbesíthetőséget és a díjat is védi.
4. **Tesztimport** 20 névjeggyel (`rendszer_teszt`), ellenőrzés API-val, aztán teljes import csoportonként.
5. A **folyamatban lévő** AC-automatizmus-tagokat **nem** importáljuk workflow-triggerelő csoportba (különben duplán kapnának levelet) – ők az AC-ben futnak ki (10. fejezet).

---

## 9. Előfeltételek, döntések

| # | Mit | Ki | Határidő |
|---|---|---|---|
| D1 | ✅ (2026-12-12) „Mehet a nagy csomag”: a legmagasabb (Advanced) csomag, ~15 000 feliratkozóra. A megvásárlás a fiókgazda feladata (számlázás). | Te | dec. 25. előtt |
| D2 | Feladó domain(ek) és DNS-hozzáférés (SPF, DKIM, DMARC) – szemészet és plasztika külön feladónéven. **Döntés: a DNS-t csak a végén, az élesítés előtt állítjuk** (F4b). | Te + domain-kezelő | az élesítés előtti hét |
| D3 | A 9, 5, 75 sz. („EZT HASZNÁLJUK”, „Ne kapcsold ki!”) inaktív automatizmusok sorsa | Te / marketing | dec. 12. |
| D4 | Lencsés remarketing (59) tartalma – a lézeres levelek másolatai, új szöveg kell-e | marketing | jan. 9. |
| D5 | ~~Inaktív névjegyek~~ **Eldöntve (2026-12-10): csak az aktívak mennek át** – nem leiratkozott, nem visszapattant, nem spam, **és** az utolsó 12 hónapban megnyitott/kattintott **vagy** az utolsó 12 hónapban került be / frissült. A 12 hónap állítható; a pontos szám az AC-exportból. | Te | ✅ |
| D6 | Kvíz-eredmény (kezelés-érdeklődés) átvitele – jogi jóváhagyás | jogi / DPO | dec. 18. |
| D7 | AC előfizetés megújulási dátuma (meddig fut párhuzamosan) | Te | dec. 12. |
| D8 | Plasztikai ág: kap-e saját ML-csoportokat most (ma az app nem küldi, mert nincs AC-lista beállítva) | Te | jan. 9. |
| D9 | **Mi tölti még az AC-listákat a foglaló appon kívül?** A 26 (Szemészeti tájékoztató), 25 (Plasztika referencia), 20 (saintjameshungary.hu leadek), 34 (plasztika/esztétika foglalók), nyereményjáték-listák. Az AC-ben csak 3 használaton kívüli űrlap van, tehát weboldal-űrlap/bővítmény/Zapier küldi őket – ezeket is át kell kötni a MailerLite-ra. | Te / webes kolléga | élesítés előtt | **Állapot (2026-12-10):** a megrendelő szerint az űrlapokat a foglaló app (saintjamesalkalamssagi.lovable.app) kezeli. A foglaló app kódja és beállításai alapján azonban az app csak a 19, 31 és 18 listába ír; a 26, 25, 20, 34 listát (W08, W11, W12 belépői) nem az app tölti, és Tally-hivatkozás sincs a kódban. Ha ezek az űrlapok az appba kerülnek, a `sync-mailerlite`-ot ki kell egészíteni a tájékoztató- és plasztika-csoportokkal. **Döntés (2026-12-10):** a tájékoztató- és a plasztikai referencia-feliratkozás az appba kerül (két új beágyazható űrlap), és a plasztikai leadek is az appból mennek a MailerLite-ba; a weboldalakon a régi űrlapokat élesítéskor erre kell cserélni. A W11 férfi ágához a `nem` mezőt az app nem gyűjti, ezért ott mindenki a női/általános ágat kapja, amíg nem döntünk róla.

---

## 10. Roadmap

### F0 – Hozzáférés és friss leltár · dec. 10–12.
- [ ] ActiveCampaign és MailerLite összekötése ehhez a munkamenethez (Composio) – **olvasási** jog elég az AC-hez.
- [ ] AC teljes export JSON-ba: automatizmusok + **blokkok** (trigger, wait, if/else, goal, action), levelek (tárgy, előnézet, HTML), listák, címkék, mezők → `docs/mailerlite/leltar/`.
- [ ] A 3. fejezet táblázatának frissítése a friss számokkal; a „?” döntések (D3, D7) lezárása.
- [ ] MailerLite fiók: DPA, csomag (D1), fiók-jóváhagyás (az ML új fiókot az első küldés előtt átvizsgál).

### F1 – MailerLite alapok · dec. 14–18.
- [ ] Feladók rögzítése (DNS nélkül), alapértelmezett lábléc (cím, leiratkozás), márkasablon. A domain-hitelesítés **nem** itt van, hanem az F4b-ben.
- [ ] A MailerLite által kért DNS-rekordok **kiolvasása és leírása** (`docs/mailerlite/dns-rekordok.md`), de beállítás nélkül – így a végén csak be kell írni őket.
- [x] Csoportok (5.1, 23 db) és mezők (5.2, 14 db) létrehozása API-val (2026-12-10); ID-k: `docs/mailerlite/azonositok.md`.
- [ ] Webhookok: leiratkozás, visszapattanás → app/Hub.
- [ ] Levelek konvertálása (merge tagek, linkek), építőkártyák W01–W05 elkészítése és átnézése.

### F2 – 1. hullám építése (inaktív) · dec. 21–23.
- [ ] Chrome: W01, W02, W03, W04, W05 felépítése a kártyák alapján (inaktív).
- [ ] API-visszaolvasás és összevetés a kártyákkal.
- [ ] Tesztlevelek a `rendszer_teszt` csoportnak, minden ágra (5 kvíz-eredmény, 4 foglalási állapot) – amíg nincs DNS, ezek a MailerLite saját/ideiglenes feladójával mennek, ezért a **kézbesíthetőséget** (spam-mappa) itt még nem mérjük, csak a tartalmat és a logikát.

**Ünnepi befagyasztás dec. 24. – jan. 4.: éles változtatás nincs.**

### F3 – App-kód és import előkészítése (még nem élesítünk) · jan. 5–16.
- [ ] Lovable: `sync-mailerlite` + kapcsoló + tesztek (7. fejezet); a kapcsoló marad `ac`.
- [ ] Kettős írás **csak tesztcímekkel** (`rendszer_teszt`): ellenőrizzük, hogy a jó csoportba és mezőkkel kerülnek.
- [ ] Névjegy-import előkészítése: szűrt CSV kész, 20 fős próbaimport; a teljes import **az élesítés napján** fut, hogy a névjegyadatok frissek legyenek.

### F4 – 2. és 3. hullám építése (inaktív) · jan. 12–23.
- [ ] Kártyák és Chrome-építés: W06–W08 (műtét utáni, tájékoztató), majd W09–W12 (remarketing, plasztika).
- [ ] D4 és D8 döntések szerint a tartalmak; tesztlevelek minden ágra.
- [ ] Ezzel **minden workflow kész és tesztelt, de inaktív**.

### F4b – DNS és élesítés · jan. 26-tól (a DNS-beállítás napjától számítva)
1. [ ] **DNS beállítása** a `dns-rekordok.md` alapján. Figyelem:
   - **SPF-ből csak egy rekord lehet**: a MailerLite `include:`-ját a meglévő (ActiveCampaign) SPF-rekordba kell beírni, nem új rekordot létrehozni;
   - a MailerLite DKIM-je külön kulcsnéven fut, az ActiveCampaign DKIM-jét **nem töröljük** (az AC a kifuttatásig még küld);
   - a DMARC-rekord marad.
2. [ ] Domain-hitelesítés ellenőrzése a MailerLite-ban (terjedés néhány óra – 1–2 nap), majd **a feladók átállítása a saját domainre minden workflow-ban** (Chrome-os Claude, kb. 1 óra).
3. [ ] Végső tesztlevél minden workflow-ból már a saját domainről (spam-mappa, DKIM „pass” a levélfejlécben).
4. [ ] Teljes névjegy-import.
5. [ ] **Élesítés hullámonként, fokozatos volumennel**: 1. nap W01–W05 (új leadek) + `email_provider = ml`; 3–5. nap W06–W08; 2. hét W09–W12 és az első hírlevél.
6. [ ] Első két hét napi figyelés: kézbesítés, megnyitás, visszapattanás, panasz, hiányzó csoport.

### F5 – Hub és lezárás · feb. 2. – márc.
- [ ] `ingest-mailerlite`, szolgáltató-független lead-életút nézet, riasztások ML-re.
- [ ] AC kifuttatása: a leghosszabb futó AC-automatizmus utolsó lépéséig (a friss leltár késleltetéseiből számoljuk) az AC fut, új belépő nélkül.
- [ ] AC végső export archiválása (névjegyek, levelek, statisztikák), `sync-activecampaign` kikapcsolása, AC-kulcs törlése az appból.
- [ ] AC előfizetés lemondása (D7).

---

### Gyorsított változat – teljes munkaidős részvétellel (minden munkanap 18:00-ig)

Feltétel: a döntések (D1, D3, D5, D7) az 1. nap délelőttjén megszületnek, a Chrome-os gép egész nap fut, a jóváhagyásokat azonnal megadod.

| Nap | Felhő (ez a munkamenet) | Chrome (a te gépeden) | Te |
|---|---|---|---|
| **1. – dec. 10. (cs)** | Fiókok bekötése, AC-export (~1 óra), csoportok + mezők API-val, W01–W05 kártyák és levél-HTML | délután: W01 indul | döntések, MailerLite-csomag, DPA, fiók-jóváhagyás kérése, kártyák átnézése |
| **2. – dec. 11. (p)** | W06–W12 kártyák; `sync-mailerlite` megírása (Lovable) | W01–W05 befejezése | kártyák átnézése, tesztlevelek megnézése |
| **3. – dec. 14. (h)** | visszaolvasásos ellenőrzés, app-tesztek tesztcímekkel, import-CSV + 20 fős próbaimport | W06–W12 | tesztlevelek, tartalmi javítások (D4) |
| **4. – dec. 15. (k)** | Hub `ingest-mailerlite`, hibajavítások, DNS-rekordlista | javítások | **minden kész, inaktív** – go/no-go |
| **5–6. – dec. 16–17.** | DNS után: feladó-csere, végső teszt, teljes import | feladó-csere 12 workflow-ban | DNS beállítása, élesítés jóváhagyása |

Élesítés: **„A” változat** – dec. 17-én csak az 1. hullám (W01–W05), a többi jan. 5-től; ez csak akkor javasolt, ha az ünnepek alatt valaki naponta ránéz a riasztásokra. **„B” változat (javasolt)** – dec. 15-re minden kész és inaktív, a DNS és az élesítés jan. 5–7. között.

## 11. Átállás és visszaállítás

- **Átállás:** az app kapcsolója (`email_provider`) dönti el, hova mennek az új leadek. Az átállás pillanata egy beállítás-módosítás, kódtelepítés nélkül.
- **Visszaállítás:** ha az ML élesítés után 48 órán belül hiba van (nem mennek ki a levelek, rossz ág), a kapcsoló vissza `ac`-ra; az AC-automatizmusok addig érintetlenek, tehát azonnal újra működnek.
- **Dupla levél elleni védelem:** kettős írás alatt az ML-workflow-k **inaktívak**; csak az `ml` állásra váltáskor aktiváljuk őket, és ugyanekkor kerülnek ki az AC triggerelő listáiból az új leadek.

---

## 12. Kockázatok

| Kockázat | Hatás | Kezelés |
|---|---|---|
| Az AC-automatizmus logikája (wait until, goal) nem képezhető le 1:1 | eltérő levélütemezés | kártyán egyedi megoldás + jóváhagyás; egyszerűsítés, ahol lehet |
| ML fiók-jóváhagyás késik / új domain hírneve alacsony | levelek spambe kerülnek; az élesítés csúszik | a DNS a végén van, ezért az élesítés a DNS-terjedésre vár: a rekordokat előre kiolvassuk, a fiók-jóváhagyást korán kérjük; élesítés után fokozatos volumen, csak aktív névjegyek |
| A DNS-átállításkor elrontjuk az AC küldését (második SPF-rekord, törölt DKIM) | az AC-ben kifutó sorozatok spambe mennek | egy SPF-rekord bővítése, AC DKIM marad – F4b 1. pont |
| Egyedi HTML-szerkesztő nincs a csomagban | sokkal lassabb újraépítés | D1-ben dönteni |
| Egészségügyi adat kerül az ML-be | jogi kockázat | 4. fejezet szabályai, import előtti szűrőlista, D6 |
| Plasztikai lead szemészeti csoportba kerül | adatvédelmi és márka-kockázat | `routing.ts` szabály és tesztje átkerül a `sync-mailerlite`-ba |
| Dupla levél az átállásnál | panasz, leiratkozás | 11. fejezet |
| A Hub AC-adatai állnak (10-28 óta) | elavult leltár | F0 friss export közvetlenül az AC-ből |
| Chrome-os kattintás félremegy | hibás workflow | inaktív állapot + API-visszaolvasás + tesztlevelek, élesítés csak emberi jóváhagyással |
