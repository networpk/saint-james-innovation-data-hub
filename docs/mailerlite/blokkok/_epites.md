# Levelek építése blokkonként (drag & drop)

**Döntés (2026-12-10):** a leveleket nem custom HTML-ként, hanem a MailerLite **drag & drop szerkesztőjében**, blokkonként építjük újra, hogy később bárki szerkeszteni tudja őket kód nélkül. A `levelek/*.html` fájlok csak referenciák (szöveg, linkek, színek), beilleszteni nem kell őket.

## 0. Egyszeri előkészítés (kb. 15 perc)
1. **Képek:** mind a 17 kép és a két PDF nyilvános címen van a foglaló appban: `https://saintjamesalkalamssagi.lovable.app/email/<fájlnév>` (a blokktervekben már ezek a címek szerepelnek). A Chrome-os Claude a kép blokkban a MailerLite fájlkezelőjének „URL-ről” / „Import from URL” lehetőségével húzza be őket, így a MailerLite saját tárhelyére kerülnek. Ha ilyen lehetőség nincs, a kép blokk „Image URL” mezőjébe írja be a címet. Kézi feltöltés nem kell.
2. **Alapsablon:** a `_sablon.md` alapján hozd létre a **„Saint James alap”** sablont (Templates → Saved templates / vagy az első levélből „Save as template”). Fejléc: logó. Lábléc: aláírás, kis logó, Facebook + Instagram ikon, a MailerLite saját lábléc-blokkja (cím + leiratkozó link).

## 1. Egy levél építése
1. Az e-mail lépésben: **Drag & drop editor** → a „Saint James alap” sablon.
2. A fejléc-logó linkjét állítsd a blokkterv szerint (szemészeti levél: `https://lassjol.hu`, egyébként `https://saintjameshungary.hu/`).
3. A blokkterv „Tartalomblokkok” listáját **sorrendben** rakd a fejléc és a lábléc közé:

| Blokkterv-sor | MailerLite blokk |
|---|---|
| **Címsor (H2)** | Text blokk, Heading 2 (Playfair Display vagy Georgia) |
| **Címsor (H3)** | Text blokk, Heading 3 |
| **Szöveg** | Text blokk; a `**félkövér**` részek félkövérek, a `[szöveg](url)` linkek linkek; a ` / ` sortörést jelöl |
| `  - ` kezdetű sorok | felsorolás ugyanabban a Text blokkban |
| **Kép** | Image blokk a File managerből a megadott fájlnévvel; a `width` a megjelenítési szélesség (650 = teljes szélesség); ha van `link:`, a kép kattintható |
| **Gomb** | Button blokk a megadott felirattal és URL-lel; szín a forrás-HTML-ből (`levelek/…html`, `es-button`) |

4. Változók: `{$name}`, `{$email}`, `{$idopont_datum}` – a MailerLite-ban a „Personalize” menüből szúrd be, ne kézzel gépeld, ha a szerkesztő mást ajánl.
5. Mentés. **Tesztlevelet ne küldj**, workflow-t ne kapcsolj be.

## Időigény
Kb. 15–25 perc levelenként, 17 levélre **5–7 óra** Chrome-ban (a sablon után a rövid levelek gyorsabbak). A W11 női és férfi ágának N3–N5 levelei azonosak: elég egyszer megépíteni, és a második ágba másolni (Duplicate).

## Ismert pontok
- A kérdőív-PDF és az ÁSZF-PDF már az app tárhelyén van (`/email/kerdoiv.pdf`, `/email/aszf.pdf`), a blokktervek ezekre mutatnak.
- A W02a cím-sorában forrás-elírás van („Bécsi út 68-840 Budapest”) – javítva építsd: „1034 Budapest, Bécsi út 68-84.”

## Írásjelek (2026-12-11)
A levelek szövegében, tárgyában és előnézetében **nem használunk gondolatjelet** (– vagy —) mondatközi írásjelként, mert AI-szövegre utal. Helyette vessző, pont vagy kettőspont. Számtartományban (pl. 68-84, 3–5 nap) maradhat. Ha a forrásszövegben mégis gondolatjel van, a blokkterv szerinti (javított) változatot építsd.

## Térközök (2026-12-11)
- Az egymás után jövő szövegsorokat (alcímmel együtt) **egy szövegblokkba** építsd, a bekezdések között egy Enterrel. Új blokk csak kép, gomb, H2 címsor vagy elválasztó előtt kezdődik.
- Az alcím (pl. „Parkolás”) félkövér sor a szövegblokkon belül, nem külön blokk.
- A szövegblokkok felső és alsó belső margója (padding) **10 px**. A bekezdések között ne legyen üres sor.
- A már megépült leveleket is így igazítsd: vond össze az egymás utáni szövegblokkokat, és állítsd 10 px-re a margót.

## Állapot (2026-12-12): utolsó építési kör
- A „b” blokkterv szerint megépült a 9 régi levél: W02a, W02b, W08, W11-N1, W11-N2, W11-N4, W11-N5, W12-1, W12-2. A tárgy és az előnézet-szöveg a blokkterv fejlécéből jön. Az ikonsorok a `_ikon-oszlopok.html`, a W08 tényblokkja a `_tenyek-blokk.html` szerkezetével készült (fix 52 px ikonok). Lábléc: „SJ lábléc”. A workflow-khoz, várakozásokhoz, feltételekhez nem nyúltunk.
- A fejléc-logó linkje a plasztikai levelekben (W11, W12) `https://saintjameshungary.hu`, a szemészetiekben `https://lassjol.hu`.
- A felső „Böngészőben megnyitás” sor mind a 27 levélben és a két alapsablonban rejtett (MailerLite „Preheader is hidden” állapot). A lábléci „Megnyitás böngészőben” link megmaradt, levelenként egyszer.
- Ellenőrzés: mind a 27 levél előnézete (felső link nincs, lábléci link 1×, gondolatjel 0, ikonok 52 px), a 9 újraépített levél asztali (700 px) és mobil (375 px) nézetben is.
- Nyitva: W11-N4 mobilon a „beavatkozásokat” szó az ikonsorban szótag nélkül törik („beavatkozások / at”), feltételes elválasztás (`&shy;`) kellene bele; a W17-1-ben még nincs Google-értékelés link; a W11-N3 csapatfotója változatlan.
