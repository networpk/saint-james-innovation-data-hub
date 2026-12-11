# W18 Plasztika – félbehagyott foglalás

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

**ÚJ WORKFLOW** (nincs AC-megfelelője; döntés 2026-12-11: „kell minden”). A levelek szövege tervezet: élesítés előtt tartalmi és jogi jóváhagyás kell.

A félbehagyott plasztikai foglaló a `pla_lista_weboldal` csoportba is bekerül, így a W11 nurture-t is megkapja. A W18 egyetlen gyors levél: „fejezd be a foglalást”.

- **Név:** `W18 Plasztika félbehagyott foglalás`
- **Trigger:** *joins group* → `pla_allapot_felbehagyott`
- **Ismételt belépés:** NEM
- **Feladó:** `Saint James Vision and Aesthetics Center` · `recepcio@stjameshospital.hu`

## Lépések
1. **Delay:** 1 óra (ha nincs óra, 1 nap)
2. **Condition:** tagja-e a `pla_lista_foglalas` VAGY `pla_allapot_visszahivas` csoportnak? IGEN → vége
3. **Email** – `Folytatod a foglalást?` · előnézet: `Ott folytathatod, ahol abbahagytad.` · blokkterv: `blokkok/W18-1.md` · sablon: plasztika

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> Hozd létre a W18 workflow-t a kártya szerint. A leveleket a **drag & drop szerkesztőben**, a megadott „Saint James alap” sablonváltozatból indulva, a blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md`); custom HTML-t ne használj. Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.

## Új dizájn (2026-12-11)
A levelek a blokkok/_dizajn.md szerint készülnek (sávos háttér, ikonképek, fotó, egy fő gomb). **A tárgy és az előnézet-szöveg a blokkterv fejlécében van, az az érvényes**, ha eltér a fenti táblázattól.
