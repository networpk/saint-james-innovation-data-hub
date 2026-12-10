# W11 Plasztika nurture   (AC forrás: #98 „St James-Plasztika-Flow”)

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

Forgalom: 3 hónap alatt **159 belépő** (utolsó: 2026-10-25). Eddig összesen 943 fő; a női ág 941, a férfi ág 3 levelet küldött.

## Beállítások
- **Név:** `W11 Plasztika nurture`
- **Trigger:** *When subscriber joins a group* → `pla_lista_weboldal`
  (AC-ben: feliratkozik a „Website Leads - Saintjameshungary.hu” (20) listára. Ezt a listát nem a foglaló app tölti – lásd D9.)
- **Ismételt belépés:** NEM
- **Feladó:** `Saint James Látásjavító, Esztétikai és Plasztikai Központ` · `recepcio@stjameshospital.hu`

## Lépések
1. **Action → Add to group:** `pla_flow_nurture`
2. **Condition:** mező `nem` = `férfi` ⚠️ *(AC szegmens 611 tartalma nem látszik; a levélnevek – „Welcome email - férfi / női” – alapján ez a feltétel)*
   - **IGEN (férfi ág)**
     1. Email – `Első lépések a magabiztos megjelenés felé` · előnézet: `Elismert plasztikai sebészek, modern környezet` · `levelek/W11-F1.html`
     2. Delay 3 nap
     3. Email – `Amit jó tudnod, mielőtt döntesz a beavatkozásról` · előnézet: `Online konzultáció, szabad orvosválasztás, részletfizetés` · `levelek/W11-F2.html`
     4. Delay 7 nap
     5. Email – `Ismerd meg plasztikai sebészeinket` · előnézet: `Tapasztalat, precizitás és empátia minden beavatkozás mögött.` · `levelek/W11-N3.html`
     6. Delay 3 nap
     7. Email – `Még gondolkodsz a beavatkozáson? Segítünk dönteni.` · előnézet: `Diszkrét, prémium környezetben várunk – csak egy konzultáció választ el.` · `levelek/W11-N4.html`
     8. Delay 7 nap
     9. Email – `Tegyük meg a következő lépést – veled együtt` · előnézet: `Ha készen állsz a változásra, itt a legjobb helyen vagy.` · `levelek/W11-N5.html`
   - **NEM (női / ismeretlen ág)**
     1. Email – `Plasztikai beavatkozások egyedi igényekre szabva` · előnézet: `Modern klinika, elismert plasztikai sebészek` · `levelek/W11-N1.html`
     2. Delay 3 nap
     3. Email – `Amit jó tudnod, mielőtt döntesz a beavatkozásról` · előnézet: `Online konzultáció, szabad orvosválasztás, részletfizetés` · `levelek/W11-N2.html`
     4. Delay 7 nap
     5. Email – `Ismerd meg plasztikai sebészeinket` · `levelek/W11-N3.html`
     6. Delay 3 nap
     7. Email – `Még gondolkodsz a beavatkozáson? Segítünk dönteni.` · `levelek/W11-N4.html`
     8. Delay 7 nap
     9. Email – `Tegyük meg a következő lépést – veled együtt` · `levelek/W11-N5.html`

A két ág 3–5. levele **azonos** (AC-ben is az volt), csak az 1–2. levél tér el kissé.

## Levelek (AC message → fájl)
339 → W11-N1 · 340 → W11-N2 · 341 → W11-N3 · 342 → W11-N4 · 343 → W11-N5 · 338 → W11-F1 · 344 → W11-F2

## Eltérések / teendők (⚠️)
1. **Férfi ág:** összesen 3 embernek ment ki. Egyszerűsítési javaslat: egyetlen ág (a női ág levelei), a nemre semleges szöveggel – lásd `level-fejlesztesi-javaslatok.md`. Addig híven átépítjük.
2. A `nem` mezőt az AC-ben egy külső űrlap tölti (D9). Ha az új forrás nem küldi, mindenki a NEM ágra megy – ez a nagyobb, működő ág, tehát biztonságos.
3. **AC „Státusz” mező törlése** (blokk 1639) kimarad – új feliratkozónál üres.
4. Képek az AC tárhelyén → élesítés előtt áthelyezni.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> A MailerLite-ban hozz létre egy új workflow-t a mellékelt W11 kártya szerint: név, trigger, csoportba tétel, majd egy feltétel a `nem` mezőre két ággal, ágankénti 5 levéllel és várakozásokkal. Minden levélnél custom HTML, a megadott fájl teljes tartalma, tárgy és előnézet a kártyából. Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.
