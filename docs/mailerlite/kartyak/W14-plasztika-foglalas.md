# W14 Plasztika foglalás – visszaigazolás + emlékeztető

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

**ÚJ WORKFLOW** (nincs AC-megfelelője; döntés 2026-12-11: „kell minden”). A levelek szövege tervezet: élesítés előtt tartalmi és jogi jóváhagyás kell.

A W02 mintájára, a plasztikai konzultáció foglalásaira. **Átmeneti megoldás**: hosszabb távon ezt is a foglaló app küldi (Resend), mint a W02-t.

⚠️ Az `idopont_datum` mező **közös** minden üzletágnál, ezért minden workflow első lépése az `uzletag` ellenőrzése, különben más üzletág levele menne ki.

## W14a – Visszaigazolás
- **Név:** `W14a Plasztika foglalás visszaigazolás`
- **Trigger:** *When subscriber updates a field* → `idopont_datum`
- **Ismételt belépés:** IGEN
- **Feladó:** `Saint James Vision and Aesthetics Center` · `recepcio@stjameshospital.hu`
1. **Condition:** mező `uzletag` = `plasztika`? NEM → vége
2. **Email** – tárgy: `Foglalásod visszaigazolása 📅` · előnézet: `Időpont, helyszín, parkolás egy helyen.` · blokkterv: `blokkok/W14a-1.md` · sablon: plasztika

## W14b – Emlékeztető 1 nappal előtte
- **Név:** `W14b Plasztika foglalás emlékeztető`
- **Trigger:** dátum alapú → `idopont_datum`, pontos dátum, **1 nappal előtte, 10:00** (Europe/Budapest)
- **Feladó:** `Saint James Vision and Aesthetics Center` · `recepcio@stjameshospital.hu`
1. **Condition:** mező `uzletag` = `plasztika`? NEM → vége
2. **Email** – tárgy: `Emlékeztető: holnap várunk 📅` · előnézet: `Helyszín és parkolás egy helyen.` · blokkterv: `blokkok/W14b-1.md` · sablon: plasztika

A csak visszahívást kérők nem kapják meg, mert nincs `idopont_datum`.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> Hozd létre a W14a és W14b workflow-t a kártya szerint; mindkettő első lépése az `uzletag` = `plasztika` feltétel. A leveleket a **drag & drop szerkesztőben**, a megadott „Saint James alap” sablonváltozatból indulva, a blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md`); custom HTML-t ne használj. Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.

## Új dizájn (2026-12-11)
A levelek a blokkok/_dizajn.md szerint készülnek (sávos háttér, ikonképek, fotó, egy fő gomb). **A tárgy és az előnézet-szöveg a blokkterv fejlécében van, az az érvényes**, ha eltér a fenti táblázattól.
