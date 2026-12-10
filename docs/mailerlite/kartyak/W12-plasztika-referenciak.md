# W12 Plasztika referenciák   (AC forrás: #102 „Saint James -Plasztika-Referenciák feliratkozó flow”)

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

Forgalom: 3 hónap alatt **39 belépő** (utolsó: 2026-12-06). Az 1. levél nagyon jól teljesít: 102 kiküldés, 72 megnyitás, 63 kattintás.

## Beállítások
- **Név:** `W12 Plasztika referenciák`
- **Trigger:** *When subscriber joins a group* → `pla_referenciak`
  (AC-ben: feliratkozik a „Saint James - Plasztika - Referencia porál feliratkozók” (25) listára – külső forrás, lásd D9.)
- **Ismételt belépés:** NEM
- **Feladó:** `Saint James Látásjavító, Esztétikai és Plasztikai Központ` · `recepcio@stjameshospital.hu`

## Lépések
1. **Email** – `Hozzáférés a referencia galériához 🖼️` · előnézet: `Köszönjük a feliratkozást!` · `levelek/W12-1.html`
2. **Delay** 2 nap
3. **Email** – `Tedd meg a következő lépést!` · előnézet: `Foglalj időpontot konzultációra 📅` · `levelek/W12-2.html`

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> A MailerLite-ban hozz létre egy új workflow-t a mellékelt W12 kártya szerint (2 levél, köztük 2 nap várakozás, custom HTML). Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.
