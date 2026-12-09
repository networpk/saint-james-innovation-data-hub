# Változásnapló – Saint James Innovation Data Hub

Visszamenőleg összeállítva a git előzményekből és a Lovable-feladatok (PART) sorrendjéből. Minden dátum 2026. szeptember 30. – október 1. Az adatbázis-migrációk a `db/migrations/` mappában vannak, a tesztek a `db/tests/` mappában (jelenleg 31 sikeres teszt).

A „Lovable" jelölésű pontok a Hub projektben (UI és szerveroldali útvonalak) készülnek; a migrációkat a Lovable a rögzített commitból, ellenőrzőösszeggel futtatja.

## [Várakozik / folyamatban]
- **Riasztás-frissítés időtúllépésének javítása (0050, tervezet, jóváhagyásra vár):** az `alerts:refresh` az éles adatbázison napok óta a futások ~80%-ában „statement timeout” hibával állt le (10 napban 239 futásból 45 sikerült). Ok: a `refresh_alerts()` az `insights()` mind a 13 blokkját kiszámolta, majd a kikapcsolt szabályok sorait eldobta; a hat kikapcsolt szabály közt van a leglassabb (`halo_effect`, ~2,9 s), így hideg gyorsítótárral ~8,3 s lett, a 8 s-os API-időkorlát fölött. Javítás: új `alert_rule_wanted(kulcs)` kapu, amely csak a `refresh_alerts()` tranzakciójában (`app.alerts_enabled_only`) hagyja ki a kikapcsolt szabályok blokkjait; az `insights()` közvetlen hívása (Észrevételek oldal) változatlanul mind a 13 blokkot adja, a `refresh_alerts()` kimenete azonos marad. A konverziómérést, a táblákat és az adatot nem érinti. Tesztek: `db/tests/alerts_skip_disabled.test.mjs` (4 teszt: azonos kimenet régi és új függvénnyel, a kikapcsolt blokk tényleg nem fut, közvetlen `insights()` változatlan, jogosultság). Éles hatása még nem mért; a blokkonkénti mérésből a hideg futás ~8,3 s-ról ~4–5 s-ra várható.
- **AI-naplótábla legkisebb jogosultság (0049, tervezet, jóváhagyásra vár):** a 0046 éles alkalmazása után kiderült, hogy a Lovable Cloud alapértelmezett jogai az `ai_egress_log` táblán az `anon` és az `authenticated` szerepnek is minden jogot megadtak (a 0046 csak a SELECT-et kérte), a `service_role`-nak pedig TRUNCATE-ot is. Védelem eddig is volt (RLS: csak admin olvas, írási policy nincs; a trigger a TRUNCATE-ot és a szabálytalan módosítást tiltja), a 0049 a jogokat is a legkisebbre állítja: anon semmi, authenticated csak SELECT, service_role SELECT/INSERT/UPDATE/DELETE. Csak jogosultság, adat és szerkezet nem változik, idempotens. 5 új teszt.
- **Asszisztens-maszkolás támogatása (0048, tervezet, jóváhagyásra vár):** az `assistant_conversation` új `alias_map` oszlopa (álnév → valós név térkép beszélgetésenként, hogy a modell álnevei a válaszban és a lekérdezési paraméterekben visszafordíthatók legyenek) és az `assistant_message` új `content_masked` oszlopa (a modell álneves szövege a következő kör történetéhez; NULL = nem küldhető a modellnek). Nincs adatmódosítás; a meglévő sorokra üres térkép és NULL. A térkép valós neveket tartalmaz, ezért a meglévő RLS alatt marad (csak a tulajdonos látja). 3 új teszt.
- **AI-adathatár naplótábla (0046, tervezet, jóváhagyásra vár):** új `ai_egress_log` tábla az Asszisztens AI-szolgáltatója felé menő kérések naplójára (méret, darabszám, kitakarások száma, a kérés SHA-256 ujjlenyomata, státusz; **tartalmat soha nem tárol**). Csak az admin olvassa (RLS), írni csak a service_role tud. A lezárt sor nem módosítható, 90 napnál fiatalabb sor nem törölhető, a tábla nem üríthető (a szerver számára sem; a táblatulajdonos a triggereket kikapcsolhatja). `ai_egress_log_cleanup()` (90 napnál régebbi sorok törlése, nincs ütemezve) és `ai_egress_month_stats()` (havi összesítő a hívó jogával). A migráció az Asszisztens kapcsolóját NEM állítja be: a `private_settings.assistant_enabled = 'true'` értéket az alkalmazás-oldali csomag (kill switch, kimenő kapu, eszközönkénti engedélyezőlista) használja, hiányzó érték = kikapcsolt Asszisztens. 7 új teszt.
- **Dátumkorlátos kampány-tölcsér olvasó (0047, tervezet, jóváhagyásra vár):** `campaign_funnel_range(_from, _to)` a `mart_campaign_funnel_daily` nézet saját definíciójából generálva (csak a három alap-olvasás kap dátumszűrőt, így a két számítás azonos), `campaign_funnel_range_stale()` jelzi, ha a nézet a generálás óta megváltozott, és az `idx_fadp_campaign_class` index. Horgony hiányában a migráció hibával megáll. A kliens a függvény hiányában a nézetre esik vissza. 5 új teszt. A haszon az éles adaton mérendő (a demóban 2,4 s → 1,05 s / kérés ~1 000 sorra).
- **Platform-minőség: a leadek lépcsője Google / Meta / TikTok / organikus / direkt szerint (0045, tervezet, jóváhagyásra vár):** új `lead_platform` nézet (lead-szintű platform-besorolás kattintási azonosító és UTM szerint; a Meta-fbclid organikus közegnél nem Meta; referrer szerinti organikus) és `platform_funnel(p_from, p_to, p_business_line, p_min_age_days)` függvény: személy szinten (az első lead platformja szerint) kezelt / online foglalt / recepción beírt (CRM „beirva") / foglalt összesen / lezárt / kezeletlen, 95%-os Wilson-sáv, a lezajlott online időpontok és a hozzájuk tartozó számlázási sor (a megjelenés alsó becslése), költség, költség / foglalt és a rögzítési arány (azonosított személyek / platform által jelentett lead). Csak riport, nem küld vissza semmit a platformoknak. Valós adaton (olvasással) ellenőrizve: Google 96/204 (47%), TikTok 12/22 (55%), Meta 20/61 (33%) 2026-10-14 és 10 nappal ezelőtt közötti leadekre. A recepción telefonon beírt foglalásokhoz nincs Dokirex-azonosító (a CRM-es „beírva" leadek 0-nak), ezért a megjelenés most csak az online foglalásokra mérhető. 8 új teszt.
- **Kereslet-minták és előrejelzés kampányonként (0043, tervezet, jóváhagyásra vár):** új `fact_campaign_daily` (kampány-szintű napi tábla: költés, megjelenés, kattintás, konverzió, keresési megjelenési részesedés, költségkeret- és rang-veszteség; Google Ads először, Meta/TikTok később ugyanide), és három tagoknak elérhető függvény: `forecast_patterns` (hét napja és hónapon belüli hét szerinti index, t-értékkel), `forecast_campaign` (tény / várt / sáv a múltra, előrejelzés a jövőre: szint × hét napja szerinti index) és `forecast_alerts` (a legutóbbi napok tartós eltérése a várttól, a keretveszteség környezetével). Mutató: SEARCH kampányoknál kereslet = megjelenés / megjelenési részesedés, máshol megjelenés; a mai (nem teljes) nap nincs a sorozatban. PII nélkül. Valós adaton (2023–2026, 13 973 kampány-nap) ellenőrizve: a függvények a Python-elemzés eredményét adják (GSN Brand hétfő 1,37, szombat 0,66), és a 2026-10-27-i brand-költségesést 'figyelem'-ként jelzik. 9 új teszt. A **0044** az `invoke_ingest` fehérlistáját bővíti az `ingest-campaign-daily` útvonallal (cron nélkül), 1 új teszt (összesen 130).
- **Lead-minőség / kifogási okok a Hubban (0042, tervezet, a foglaló kifogás-funkciójának migrációja és a `hub-export` bővítése után alkalmazható):** a `fact_lead` öt új CRM-oszlopot kap (`crm_status`, `crm_status_category`, `objection_reason`, `objection_source`, `crm_updated_at`), új `dim_objection_reason` törzs, `lead_episode_crm` nézet (epizódonként az utoljára kezelt rekord) és három összesítő (`lead_objection_summary`, `lead_objection_by_channel`, `lead_objection_by_campaign`); PII nélkül, a megtekintő is látja. A foglaló app saját statisztikája egyedi telefonszám-kontaktot számol, a Hub 24 órás epizódot, ezért a darabszámok kismértékben eltérhetnek. 15 új teszt (összesen 120).
- **Lead-epizódok forrástípus szerinti bontása (0041):** a Kampányok Mindösszesen időpontfoglaló / weboldal (Elementor) / kézi import bontása (`lead_source_episode_summary`); az epizód típusa az első rekordjáé, a típusok összege a Mindösszesen epizódszám.
- **Lead-epizódok (0040, alkalmazva és ellenőrizve 2026-10-22: 600 rekord, 516 epizód, 480 személy):** ugyanaz a személy ugyanazon üzletágban az epizód első rekordjától számított 24 órán belül egy lead (`lead_episode` nézet, `lead_channel_episode_summary`, `lead_episode_totals`); a nyers `lead_channel`/`lead_channel_summary` változatlan. A Kampányok Grand total „Hub lead” ma nyers rekordokat számol (600 rekord, 480 személy, 516 epizód a vizsgált 60 napban). Az Elementor és a kézi import benne marad.
- **Dokirex:** megjelent/lemondott állapot és bevétel – a Dokirex válaszára vár (`docs/dokirex-kerdesek.md`).
- **Forrás-attribúció a foglaló appban:** az utolsó vizsgálatkor 0 leadnek volt UTM-je vagy click id-ja; a lassjol.hu GTM-szkriptjét ellenőrizni kell.
- **Meta-hirdetések UTM-címkéi:** a szemészeti költés kb. 15%-ánál, az esztétikai hirdetéseken szinte mindenhol hiányzik az `utm_campaign`.
- **Lovable PART 13–15:** „Ma/Tegnap" előbeállítás, ActiveCampaign réteg felülete, e-mail megtekintő és automatizmus-lépcső, teljesítmény-javítás.
- **Windsor:** a próbaidő lejárta előtt fizetős csomag kell.

## Foglaló: dataLayer-események (Lovable foglaló projekt, `b49a357`) – publikálásra vár
- Új `bookingTracking.ts`: csak az időpontfoglaló flow küld eseményt (`lead_created`, `appointment_booked`, `callback_requested`, lépés-események), `lead_id` és személyes adat nélkül, csak a `lassjol.hu` és `www.lassjol.hu` felé; a `booking-lead` válasza `created` jelzőt kapott. A kérdőív nem küld eseményt.
- A szülőoldali GTM-listener: `integrations/lassjol-parent/gtm-booking-events-listener.html`; a GTM-útmutató külön dokumentumként nincs a repóban.

## [0026] Alkalmassági lead kiesés riasztás – `db/migrations/0026_quiz_lead_alert.sql`
- Az alkalmassági kérdőív leadmentése 2026-09-22 óta csendben nem működött: a mentő kód `insert ... returning` hívása az anonim szerepnek RLS-hibával elbukott, a hibát a felület elnyelte, a látogató mégis látta az eredményoldalt. 09-29 óta 12 befejezett kérdőív-session (a korábbi napokra nincs session-követés) nem hozott mentett leadet.
- Új riasztás (`quiz_lead_gap`, kritikus): ha az elmúlt 3 napban legalább 5 kérdőív ért az eredményig, és a mentett alkalmassági leadek aránya 30% alatt van.
- A javítás a foglaló projektben készül (kliensoldali azonosító-generálás, `.select()` nélküli mentés, újrapróbálkozás), publikálásra vár.

## [0025] Organikus posztok – `db/migrations/0025_organic_social.sql`
- Bejegyzésenként napi pillanatkép az Instagram-posztok (reel, kép, karusszel) és a Facebook-posztok elérésről, megtekintésről, like-ról, kommentről, mentésről, megosztásról, átlagos nézési időről és a reel-továbbgörgetésről (`dim_social_post`, `fact_social_post_daily`, `mart_social_post`).
- `social_summary()` (típusonként és a legjobb poszt), `social_post_trend()` (a poszt elérésének idősora a közzététel óta).
- Forrás: Windsor `instagram` és `facebook_organic`. Fenntartás: a Windsorban jelenleg bekötött Facebook-oldal (Saint James Eye Clinic Budapest, ~200 követő) nem az aktív oldal; az aktív oldal posztjai csak a Windsorba kötés után jelennek meg.

## [0024] Foglalás-definíció – `db/migrations/0024_booking_definition.sql`
- Az Áttekintés „Foglalás" száma 3 volt, mert csak a Dokirex-azonosítóval rendelkező leadet számolta, az azonosítót viszont a foglaló csak 2026-09-30 óta menti. A kiválasztott időpont (dátum, idő) korábban is rögzült: szept. 1. óta 44 lead rögzített időpontot, ebből 41-nek nincs azonosítója.
- Új definíció: foglalt = Dokirex-azonosító VAGY rögzített időpont VAGY „Kész" lépés, és nem visszahívás. Érinti a lead-életutat, az Áttekintés tölcsér-nézetét és a korrelációs jeleket.
- Fenntartás: a rögzített időpont nem ugyanaz, mint a Dokirex által visszaigazolt foglalás. A pontos szám a Dokirex olvasó hozzáférésével (`docs/dokirex-kerdesek.md`) ellenőrizhető.

## [0023] Lead-életút: „elküldte az adatait" és „végigvitte" szétválasztva – `db/migrations/0023_lead_outcomes.sql`
- Korábban a foglaló Küldés gombja (az első képernyő hozzájárulásokkal) már „foglalt" kimenetnek számított, pedig a lead ekkor még csak elküldte az adatait. Ma így a Hub 13 végigvittet mutatott, miközben csak 2 foglalás volt.
- Új kimenetek: **foglalt** (Dokirex-azonosító vagy „Kész" lépés), **visszahívást kért**, **elküldte az adatait** (de nem vitte végig), **félbehagyta** (nem küldte el az adatait). „Végigvitte" = foglalt + visszahívás.
- Személy-szintű számok (e-mail/telefon hash): ha valaki először elküldte az adatait, később foglalt, egy személynek számít, a legjobb kimenettel. A sor-szintű számok megmaradnak.
- A GA4-egyeztetésben a „lead" mostantól az elküldött adat, a „foglalás" a valódi foglalás.

## [0022] Csendes hibák – `db/migrations/0022_silent_failures.sql`
- Az `invoke_ingest` hívása a cron szerint „sikeres" volt akkor is, ha a betöltő 401/500-at adott. Új `http_alerts()`: a `net._http_response` nem 2xx válaszaira és időtúllépéseire kritikus riasztás (`http_failing`, küszöb: 2 hiba / 3 óra).
- Új `ingestion_close_stuck()`: a 15 percnél régebbi „running" futást hibásra zárja (időtúllépés), 10 percenként ütemezve; a lezárt futás a meglévő „Betöltési hiba" riasztásban megjelenik.
- Az önellenőrzés (`schema_selfcheck()`) kibővült a két új függvénnyel.

## [0021] Önellenőrzés és riasztás-hangolás – `db/migrations/0021_selfcheck_tuning.sql`
- `schema_selfcheck()` és `schema_missing()`: kimutatja, ha egy migrációból hiányzik egy objektum (a korábbi 0018-as kimaradás mintájára).
- A `click_session_gap` küszöbe 100→300 kattintás és 0,6→0,35 arány: a GA4 hozzájárulás miatti alulmérés ne adja a riasztások felét (21 a 44-ből).

## [0020] Ütemezett feladatok hibáira riasztás – `db/migrations/0020_cron_alerts.sql`
- Élő ellenőrzéskor kiderült, hogy az `ingest-leads`, `ingest-ac`, `ingest-alerts` és `ingest-seo` cron-hívások elbuknak („unknown ingest route"), így a leadek és az ActiveCampaign-adatok nem frissültek. Az új riasztás a `cron.job_run_details` hibáit figyeli.

## [0019] Google-kampányazonosító a leadből – `db/migrations/0019_google_campaign_id.sql`
- A Google automatikus címkézése az URL-be teszi a `gad_campaignid` paramétert; a `sj-attribution` szkript átadja a foglalónak, a Hub a leadet ezzel köti a Google-kampányhoz (`lead_journey.google_campaign_id`, `lead_google_campaign`), `utm_campaign` nélkül is.

## [0018] dataLayer-események és mérés-egyeztetés – `db/migrations/0018_datalayer_events.sql`
- A foglaló új eseményei (`appointment_booked`, `callback_requested`, lépés-események) bekerülnek a tölcsérbe.
- Napi egyeztetés a saját adatbázis és a GA4 között, lefedettség-mutató és riasztás (a GA4 hozzájárulás-függő, a saját adatbázis marad az igazság).

## [0017] ActiveCampaign: e-mail tartalom és automatizmus-lépcső – `db/migrations/0017_ac_emails_flow.sql`
- Kiküldött e-mailek tartalma (tárgy, előnézeti szöveg, HTML) és a kampányok valódi nevei (`campaign_label`), a `#434`-szerű azonosítók helyett.
- Automatizmus-lépcső: hányan jutnak el az n. lépésig, forrás szerinti bontásban (`ac_flow_steps`, `ac_flow_by_source`), az automatizmus e-mailjeivel (`ac_flow_emails`).
- Az AC nem ad lépésneveket, ezért a lépések sorszámmal szerepelnek.

## [0016] Teljesítmény – `db/migrations/0016_performance.sql`
- Az `insights()` több mint egy percig futott. Ok: a korrelációs motor minden jelpárt kiszámolt, és a jel-nézetet többször olvasta, a márka-kulcsszó téma kétszer számolódott.
- Javítás: a jel-nézet egyszer fut, a hatás-szabály csak a releváns jelpárokat számolja, a személyszintű lead-keresés indexet kapott. Az eredmény azonos a régivel (teszttel igazolva).

## [0015] ActiveCampaign réteg – `bc588c5`
- Névjegyek hash alapján a leadhez kötve (e-mail nem tárolódik), automatizmus-előrehaladás, kampány-arányok, három új riasztás (lead az AC-n kívül, elakadt tagságok, magas visszapattanás).
- Egészségügyi mezők nem kerülnek át.
- Első élő futás: 27 948 névjegy, 50 480 automatizmus-tagság; a 301 elmúlt 30 napi leadből 296 megvan az ActiveCampaignben.

## [0014] Lead-életút – `19dfd7c`
- Alkalmassági leadek és időpontfoglalások szétválasztva; végigvitte / félbehagyta / visszahívást kért; lépésenkénti idő; kvíz-lead és foglalás összekötése személy szintjén.
- Lovable PART 12.

## [0013] Értesítési központ – `ffb3a4c`
- Riasztások életciklussal (új, látta, elhalasztva, megoldva), duplikálás-védelem, várakozási idő, adatminőségi ellenőrzések, kézbesítési sor.
- Lovable PART 11: adatbázis, óránkénti frissítés és napi összefoglaló kész; az első futáskor 38 riasztás. A harang és a panel felülete építés alatt.

## [0012] SEO / Ahrefs – `1c9554f`
- Pillanatképek, CTR-görbe alapú lehetőségek (gyors nyeremény, fizetett–szerves átfedés, SEO-rés, kannibalizáció), minden üzletágon átívelő keresés (`entity_lookup`).
- Lovable PART 7: első betöltés 143 kulcsszó, 56 oldal (kb. 2 000 API-egység).
- Korlát: az Ahrefs a Windsoron át nem ad kulcsszó-ötleteket.

## [Dokirex – terv] – `413cd6c`
- A Dokirex API-dokumentáció elolvasva (read-only): nincs állapot-lekérdező végpont, a `LastID` jelentése nem dokumentált. Levélvázlat és megoldási terv a `docs/dokirex-kerdesek.md` fájlban.

## [0011] Kulcsszó-értékelés – `8bb9df1`
- Magyarázható döntés (folytasd / figyeld / csökkentsd / állítsd le / kevés adat) kulcsszavanként, heti előzménnyel.

## [0010] Keresés, kifejezések, téma-idővonal – `097c7ae`
- Kulcsszó- és keresésikifejezés-összesítő, globális keresés, téma-idővonal, GA4 mikro-események a tölcsérben.

## [0009] Kampány-összekötés azonosítóval – `440eb8a`
- A Meta kampány a GA4-hez név és azonosító alapján is illeszkedik (a UTM-ellenőrzés során derült ki); a GA4 tulajdonság üzletági besorolása javítva.

## [0008] Forrás szerinti konverzió – `a8131a6`
- Minden GA4 forrás (szerves és direkt is) a forrás-nézetben, események duplázás nélkül.

## [0007] Téves riasztás javítása – `0122d4a`
- Nem keletkezik „kattintás és látogatás eltér" riasztás, ha nincs betöltött GA4 adat (élő futáson derült ki).

## [0004–0006] Elemzési réteg (v2) – `8458750`, `1075f16`, `30c692c`
- Tölcsér, lemorzsolódás, kohorsz, téma-réteg, korrelációs motor késleltetéssel, kreatív-lista (Pareto, fáradás), kampány–forgalom összekötés, 13 szabályú észrevétel-motor, jogosultságok (csak bejelentkezett olvas).
- Hibajavítások útközben: korrelációs négyzetgyök hiba, azonos családú jelek kizárása.
- Lovable PART 1–6 és a 90 napos visszatöltés.

## [0001–0002] Alapok – `c2c1b8d`, `b8083f4`…`513c6eb`
- Tény-táblák (hirdetési teljesítmény, leadek, események, foglalások), KPI-célok, betöltő váz, koncepció, architektúra, ütemterv és heti riport terve.
- A Windsor-csatlakozók (Meta, Google, TikTok, GA4, Ahrefs) feltérképezve; az egészségügyi korlátozás miatt nincs Meta Pixel és konverziós visszacsatolás, csak saját mérés (`20e51ed`).

## Foglaló app (Lovable, külön projekt)
- Attribúció (`a_*` paraméterek és `postMessage`, utolsó érintés, 90 napos lejárat), strukturált Dokirex-azonosító, eseménynapló, `hub-export` végpont a Hubnak (PII nélkül). Szkript és GTM-kód: `integrations/lassjol-parent/` (`a69d2f2`, `cfdf1f1`, `ed71032`).

## Felület (Hub, Lovable)
- TikTok előnézetek tartós képekkel (PART 8), globális keresés javítása üzletág-váltással (PART 10), HU/EN nyelvváltó, kulcsszó-oldal historikus előzménnyel és döntésekkel.
