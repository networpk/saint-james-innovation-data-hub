# W17 Esztétika – utókövetés és ismétlés

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

**ÚJ WORKFLOW** (nincs AC-megfelelője; döntés 2026-12-11: „kell minden”). A levelek szövege tervezet: élesítés előtt tartalmi és jogi jóváhagyás kell.

- **Név:** `W17 Esztétika utókövetés`
- **Trigger:** dátum alapú → `idopont_datum`, pontos dátum, **7 nappal utána, 10:00**
  – Ha a „nappal utána” nem állítható: trigger *joins group* `esz_lista_foglalas`, utána várakozás a dátum utáni 7. napig; jelezd.
- **Ismételt belépés:** IGEN
- **Feladó:** `Saint James Vision and Aesthetics Center` · `recepcio@stjameshospital.hu`

## Lépések
1. **Condition:** `uzletag` = `esztetika`? NEM → vége
2. **Email** – `Hogy vagy a kezelés után?` · előnézet: `Pár szó tőled sokat segít másoknak.` · blokkterv: `blokkok/W17-1.md` · sablon: plasztika
3. **Delay:** 100 nap
4. **Email** – `Ideje lehet a következő alkalomnak` · előnézet: `Hogy az eredmény folyamatos maradjon.` · blokkterv: `blokkok/W17-2.md` · sablon: plasztika

⚠️ Kitöltendő: Google-értékelés link (W17-1). A 100 napot kezelésenként a kezelőorvossal egyeztetni.
⚠️ **Jogi:** vényköteles hatóanyag (pl. botulinum toxin) nevét lakossági marketinglevélben ne írjuk – ezért a levelek csak „esztétikai kezelés”-ről szólnak. A W15a-ban a `{$kezeles}` mező a foglalt kezelés nevét írja ki: ez tranzakciós (visszaigazoló) levél, ott elfogadható, de jogilag ellenőrizni.
⚠️ Csak megjelent páciensnek lenne helyes: amíg a Dokirex megjelenési adat nincs a MailerLite-ban, a lemondott időpontúak is megkapják.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> Hozd létre a W17 workflow-t a kártya szerint. A leveleket a **drag & drop szerkesztőben**, a megadott „Saint James alap” sablonváltozatból indulva, a blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md`); custom HTML-t ne használj. Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.

## Új dizájn (2026-12-11)
A levelek a blokkok/_dizajn.md szerint készülnek (sávos háttér, ikonképek, fotó, egy fő gomb). **A tárgy és az előnézet-szöveg a blokkterv fejlécében van, az az érvényes**, ha eltér a fenti táblázattól.
