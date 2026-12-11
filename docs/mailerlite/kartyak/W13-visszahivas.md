# W13 Visszahívás-visszaigazolás (szemészet / plasztika / esztétika)

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

**ÚJ WORKFLOW** (nincs AC-megfelelője; döntés 2026-12-11: „kell minden”). A levelek szövege tervezet: élesítés előtt tartalmi és jogi jóváhagyás kell.

Aki az appban visszahívást kér, azonnal kap egy rövid levelet: köszönjük, 1 munkanapon belül hívunk, mire számítson. Üzletáganként külön workflow, mert más a trigger-csoport és a lábléc.

| Workflow | Trigger (*joins group*) | Sablon | Tárgy | Előnézet | Blokkterv |
|---|---|---|---|---|---|
| `W13a Visszahívás – szemészet` | `szem_allapot_visszahivas` | szemészet | Megkaptuk a kérésed – hamarosan hívunk 📞 | 24 órán belül jelentkezünk. | blokkok/W13a-1.md |
| `W13b Visszahívás – plasztika` | `pla_allapot_visszahivas` | plasztika | Megkaptuk a kérésed – hamarosan hívunk 📞 | 24 órán belül jelentkezünk. | blokkok/W13b-1.md |
| `W13c Visszahívás – esztétika` | `esz_allapot_visszahivas` | plasztika | Megkaptuk a kérésed – hamarosan hívunk 📞 | 24 órán belül jelentkezünk. | blokkok/W13c-1.md |

Mindhárom: **ismételt belépés NEM**, egyetlen lépés: Email (azonnal).
- **Feladó:** `Saint James Vision and Aesthetics Center` · `recepcio@stjameshospital.hu`

⚠️ A „24 órán belül” a weboldal (/kapcsolat) ígéretével egyezik – a recepcióval egyeztetni, tartható-e hétvégén is. **Ez kritikus:** a Growth Compass szerint a Saint James negatív Google-véleményeinek közel fele (10/21) arról szól, hogy „nem érhetők el, nem hívnak vissza”. Ha egy kérést 24 órán belül nem hívtunk vissza, arra a Hub / Mail Alert riasszon.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> Hozd létre a W13a, W13b és W13c workflow-t a kártya táblázata szerint (név, trigger-csoport, egy e-mail lépés, tárgy, előnézet). A leveleket a **drag & drop szerkesztőben**, a megadott „Saint James alap” sablonváltozatból indulva, a blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md`); custom HTML-t ne használj. Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.
