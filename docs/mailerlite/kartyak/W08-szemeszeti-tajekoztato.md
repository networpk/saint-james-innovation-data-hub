# W08 Szemészeti tájékoztató   (AC forrás: #103 „Szemészeti tájékoztató”)

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

Forgalom: 3 hónap alatt **75 belépő**.

## Beállítások
- **Név:** `W08 Szemészeti tájékoztató`
- **Trigger:** *When subscriber joins a group* → `szem_lista_tajekoztato`
  (AC-ben: feliratkozik a „Lássjól - Szemészeti tájékoztató feliratkozók” (26) listára.)
- **Ismételt belépés:** NEM
- **Feladó:** `Saint James Látásjavító, Esztétikai és Plasztikai Központ` · `recepcio@stjameshospital.hu`

## Lépések
1. **Email** – tárgy: `Szemészeti tájékoztató` · előnézet: `Köszönjük a feliratkozást!` · blokkterv: `blokkok/W08-1.md`

## Eltérések / teendők (⚠️)
1. **Ki tölti a 26-os listát?** A foglaló app nem, és az AC-űrlapok sem (az AC-ben csak 3, használaton kívüli űrlap van). Valószínűleg a lassjol.hu egy űrlapja vagy bővítménye küldi az AC-be. **Ezt a forrást át kell állítani a MailerLite-ra** (`szem_lista_tajekoztato` csoport), különben a W08 soha nem indul. Kérdés: mi az az űrlap a lassjol.hu-n?
2. A tájékoztató PDF a lassjol.hu-n van (`wp-content/uploads/2026/09/SaintJames-tajekoztato-v2.pdf`) – ez megmarad, nem kell áthelyezni. A képek az AC tárhelyén vannak → élesítés előtt áthelyezni.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> A MailerLite-ban hozz létre egy új workflow-t a mellékelt W08 kártya szerint: név, trigger, egy e-mail lépés (a levél tartalmát a **drag & drop szerkesztőben**, a „Saint James alap” sablonból indulva, a megadott blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md` szerint); custom HTML-t ne használj). Mentsd, de **ne kapcsold be**. A végén írd ki a workflow URL-jét.
