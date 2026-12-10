# Levelek építése blokkonként (drag & drop)

**Döntés (2026-12-10):** a leveleket nem custom HTML-ként, hanem a MailerLite **drag & drop szerkesztőjében**, blokkonként építjük újra, hogy később bárki szerkeszteni tudja őket kód nélkül. A `levelek/*.html` fájlok csak referenciák (szöveg, linkek, színek), beilleszteni nem kell őket.

## 0. Egyszeri előkészítés (kb. 15 perc)
1. **Képek feltöltése:** a `docs/mailerlite/kepek/` mappa 17 képét egyszer töltsd fel a MailerLite **File manager**-ébe (bármely levélszerkesztőben: kép blokk → Upload; több fájl egyszerre behúzható). Így a képek már a MailerLite tárhelyén lesznek, nem az ActiveCampaignén. A fájlnevek (`img-….png/jpeg`) egyeznek a blokktervekben szereplőkkel.
   - Ha a Chrome-os Claude-nak nincs hozzáférése a fájlokhoz, ezt a lépést te csináld meg kézzel; a többit ő.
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
- A W02a „Csatoltan küldjük” mondata és a kérdőív-PDF az ActiveCampaign tárhelyén van: a PDF-et is töltsd fel a File managerbe, és a gomb linkjét arra állítsd (a fájlt a `levelek/W02a-1.html` gombjából lehet letölteni).
- A W02a cím-sorában forrás-elírás van („Bécsi út 68-840 Budapest”) – javítva építsd: „1034 Budapest, Bécsi út 68-84.”
