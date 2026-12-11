# W03 Új páciens nurture   (AC forrás: #95 „Lassjol-Új-Páciens-Flow”)

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

Forgalom: az elmúlt 3 hónapban **3 297 belépő** – ez a legfontosabb workflow.

## Beállítások
- **Név:** `W03 Új páciens nurture`
- **Trigger:** *When subscriber joins a group* → `szem_lista_kozos`
  (AC-ben: „feliratkozik bármely listára” + egy szegmensszűrő, amelynek tartalmát az API nem adja ki. A foglaló app minden szemészeti leadet – kvíz, foglalás, félbehagyott foglalás – a közös listára tesz, ezért ez a megfelelője. Plasztikai lead ide soha nem kerül.)
- **Ismételt belépés:** NEM (AC-ben a trigger egyszeri belépésű)
- **Feladó neve:** `Saint James Vision and Aesthetics Center`
- **Feladó e-mail / válaszcím:** `recepcio@stjameshospital.hu` (a MailerLite megerősítő levelet küld erre a címre – a recepciónak rá kell kattintania)

## Lépések
1. **Action → Add to group:** `szem_flow_uj_paciens`
2. **Email 1** – tárgy: `Egy lépéssel közelebb az élesebb látáshoz` · előnézet: `Modern klinika, szakértő csapat, éles látás.` · blokkterv: `blokkok/W03-1.md`
3. **Delay:** 2 nap
4. **Email 2** – tárgy: `5 tény, ami segíthet, hogy visszanyerd látásod` · előnézet: `Biztonság, szakértelem és prémium környezet.` · blokkterv: `blokkok/W03-2.md`
5. **Delay:** 2 nap
6. **Email 3** – tárgy: `Következő lépés: személyes alkalmassági vizsgálat` · előnézet: (üres) · blokkterv: `blokkok/W03-3.md`
7. **Delay:** 1 nap  ⚠️ *AC-ben „várakozás feltételig” – lásd Eltérések 1.*
8. **Condition:** feliratkozó **tagja-e** a `szem_allapot_idopont_foglalva` **VAGY** a `szem_allapot_visszahivas` csoportnak? (MailerLite: két feltétel „Any / bármelyik” kapcsolással)
   - **IGEN** → vége (foglalt vagy visszahívást kért – a recepció keresi, nem kell emlékeztető)
   - **NEM** →
     9. **Email 4** – tárgy: `Ne maradj le – nézzük át együtt a lehetőségeidet.` · blokkterv: `blokkok/W03-4.md`
     10. **Delay:** 7 nap
     11. **Condition:** ugyanaz, mint a 8. lépésben (`szem_allapot_idopont_foglalva` VAGY `szem_allapot_visszahivas`)?
         - **IGEN** → vége
         - **NEM** →
           12. **Email 5** – tárgy: `Ne maradj le – nézzük át együtt a lehetőségeidet.` · blokkterv: `blokkok/W03-5.md`
           13. **Delay:** 7 nap
           14. vége ⚠️ *AC-ben itt leiratkoztatás van – lásd Eltérések 2.*

## Levelek
| # | Tárgy | Előnézet | Blokkterv | AC message |
|---|---|---|---|---|
| 1 | Egy lépéssel közelebb az élesebb látáshoz | Modern klinika, szakértő csapat, éles látás. | blokkok/W03-1.md | 323 |
| 2 | 5 tény, ami segíthet, hogy visszanyerd látásod | Biztonság, szakértelem és prémium környezet. | blokkok/W03-2.md | 324 |
| 3 | Következő lépés: személyes alkalmassági vizsgálat | – | blokkok/W03-3.md | 325 |
| 4 | Ne maradj le – nézzük át együtt a lehetőségeidet. | – | blokkok/W03-4.md | 326 |
| 5 | Ne maradj le – nézzük át együtt a lehetőségeidet. | – | blokkok/W03-5.md | 327 |

A forrás-HTML-ekben (`levelek/`, csak referencia) elvégzett cserék: `%EMAIL%` → `{$email}`, `%UNSUBSCRIBELINK%` → `{$unsubscribe}`, `%SENDER-INFO-SINGLELINE%` → a klinika címe szövegesen, az AC betűtípus-stíluslap hivatkozása törölve. Linkek (időpontfoglaló, lassjol.hu, saintjameshungary.hu, Facebook, Instagram) változatlanok.

## Visszahívás (2026-12-11)
A foglaló appban időpont helyett **visszahívás is kérhető** (`/idopont?mod=visszahivas`). Az app az ilyen leadet a `szem_allapot_visszahivas` csoportba teszi (`sync-mailerlite/mapping.ts`). Ezért:
- a „megtért-e” feltétel mindkét csoportot nézi (8. és 11. lépés);
- mind az 5 levélben a foglalás gomb alatt kisebb szöveges link: „Inkább beszélnél előbb valakivel? Kérj visszahívást” – nem második gomb, hogy a fő gomb maradjon a fő cél;
- az app linkjein UTM van (`utm_source=hirlevel&utm_medium=email&utm_campaign=w03&utm_content=w03-N`), így a Hubban látszik, melyik levél hozott foglalást vagy visszahívás-kérést.

## Eltérések az AC-től – döntés kell (⚠️)
1. **„Várakozás feltételig” (AC blokk 1483):** az AC az 3. levél után egy szegmens teljesüléséig vár, a szegmens tartalmát az API nem adja ki. Javaslat: fix **1 nap** várakozás, utána a foglalás-ellenőrzés.
2. **Automatikus leiratkoztatás (AC blokk 1494):** az AC a második emlékeztető után 7 nappal **minden listáról leiratkoztatja** azt, aki egy (ismeretlen) feltételt nem teljesít. Ez a MailerLite-ban végleges leiratkozást jelentene, és a hírlevelet sem kapná többé. **Javaslat: nem építjük meg**, a workflow egyszerűen véget ér.
3. **Foglalás-feltétel:** az AC HA-ágainak (48fe…, 600, 602) tartalma nem látszik. A tárgyak („Még nem foglaltál konzultációt?”) alapján a feltétel valószínűleg: *nincs időpontfoglalása*. Javaslat: `szem_allapot_idopont_foglalva` csoporttagság.
4. **„Státusz” mező törlése (AC blokk 1638):** az AC a belépéskor üresre állítja a Státusz mezőt. A MailerLite-ban új feliratkozónál ez üres, ezért kihagyjuk.
5. **Képek:** az 5 levél képei az ActiveCampaign tárhelyén vannak (`content.app-us1.com`, `stripo…app-us1.com`). Az AC lemondása után eltűnhetnek → **az élesítés előtt a MailerLite fájlkezelőjébe kell feltölteni és a hivatkozást cserélni.** Addig maradnak az AC-s hivatkozások.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> A MailerLite-ban hozz létre egy új workflow-t (Automations → Create workflow → from scratch) a mellékelt W03 kártya szerint: név, trigger, majd a 14 lépés sorrendben. Minden e-mail lépésnél: tárgy és előnézeti szöveg a kártyából; a levél tartalmát a **drag & drop szerkesztőben**, a „Saint James alap” sablonból indulva, a megadott blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md` szerint); custom HTML-t ne használj. Mentsd a workflow-t, de **ne kapcsold be**. A végén írd ki a workflow URL-jét, és készíts képernyőképet a teljes folyamatról.

## Ellenőrzés (API)
- Workflow létezik, neve `W03 Új páciens nurture`, állapota inaktív
- Lépések száma és sorrendje egyezik, trigger csoportja `szem_lista_kozos`
- Tesztlevél a `rendszer_teszt` csoportnak mind az 5 levélből
