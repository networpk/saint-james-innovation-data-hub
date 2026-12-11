# W02 Online foglalás – visszaigazolás + emlékeztető   (AC forrás: #105 „Online időpontfoglalás”)

Állapot: [x] kártya kész  [ ] átnézve  [ ] felépítve (inaktív)  [ ] API-ellenőrzés OK  [ ] tesztlevél OK  [ ] AKTÍV

Forgalom: 3 hónap alatt **835 belépő**.

> **Átmeneti megoldás.** Döntés (2026-12-10): hosszabb távon a visszaigazolást és az emlékeztetőt a **foglaló app** küldi (tranzakciós levél), a foglaló app új domainre költözése után. Addig ez a két MailerLite-workflow viszi (döntés 2026-12-10: épül). Részletek: `docs/mailerlite-migracio-terv.md`, 7.1.

Az AC-ben ez **egy** automatizmus: foglalás → azonnal visszaigazolás → várakozás az időpont dátumáig (1 nappal előtte) → emlékeztető. A MailerLite-ban a „várakozás egy dátummező szerint” lépés nincs, ezért **két workflow-ra** bontjuk: W02a (visszaigazolás) és W02b (dátum alapú emlékeztető).

## W02a – Visszaigazolás
- **Név:** `W02a Online foglalás visszaigazolás`
- **Trigger:** *When subscriber updates a field* → `idopont_datum` (bármilyen új értékre)
  (AC-ben: a „Foglalt időpont dátuma” mező (42) létrejön vagy megváltozik. A foglaló app ezt a mezőt minden foglaláskor kitölti.)
  – Ha a MailerLite-ban ez a trigger nem érhető el: *joins group* → `szem_allapot_idopont_foglalva`, és jelezd.
- **Ismételt belépés:** IGEN (aki később újra foglal, kapjon új visszaigazolást) – ⚠️ AC-ben nem volt engedélyezve, lásd Eltérések 1.
- **Feladó:** `Saint James Vision and Aesthetics Center` · `recepcio@stjameshospital.hu`

Lépések:
1. **Condition:** mező `uzletag` = `szemeszet`? NEM → vége ⚠️ *(2026-12-11: az `idopont_datum` mezőt a plasztikai és esztétikai foglalás is kitölti – e nélkül nekik is a szemészeti visszaigazoló menne. Ők a W14 / W15-öt kapják.)*
2. **Email** – tárgy: `Online foglalás visszaigazoló email 📅` · előnézet: `Tájékoztató` · blokkterv: `blokkok/W02a-1.md`

## W02b – Emlékeztető 1 nappal az időpont előtt
- **Név:** `W02b Foglalás előtti emlékeztető`
- **Trigger:** *The anniversary / exact match of a date* → mező: `idopont_datum`, **pontos dátum (exact match)**, **1 nappal előtte**, küldési idő: **10:00** (Europe/Budapest)
- **Feltétel a trigger mellett (ha a felület engedi):** tagja a `szem_lista_foglalas` csoportnak
- **Feladó:** mint fent

Lépések:
1. **Condition:** mező `uzletag` = `szemeszet`? NEM → vége (ugyanazért, mint a W02a-ban)
2. **Email** – tárgy: `Emlékeztető: holnap várjuk szemészeti vizsgálatra 📅` · előnézet: `Időpont, helyszín és parkolási információk egy helyen.` · blokkterv: `blokkok/W02b-1.md`

## Levelek
| Workflow | Tárgy | Előnézet | Blokkterv | AC message |
|---|---|---|---|---|
| W02a | Online foglalás visszaigazoló email 📅 | Tájékoztató | blokkok/W02a-1.md | 447 |
| W02b | Emlékeztető: holnap várjuk szemészeti vizsgálatra 📅 | Időpont, helyszín és parkolási információk egy helyen. | blokkok/W02b-1.md | 448 |

Cserék: `%FOGLALT_IDPONT_DTUMA%` → `{$idopont_datum}`, `%EMAIL%` → `{$email}`, `%UNSUBSCRIBELINK%` → `{$unsubscribe}`, cím szövegesen, AC-betűtípusok → Google Fonts.

## Eltérések / teendők (⚠️)
1. **Ismételt belépés:** AC-ben egy kontakt csak egyszer kapta meg (aki másodszor foglal, nem kapott visszaigazolást). Javaslat: W02a-ban engedélyezni. Döntés kell.
2. **Csak dátum, időpont nincs:** a levélben „Az előjegyzés időpontja: {$idopont_datum}” – a foglaló app csak a dátumot küldi (Y-m-d), az órát nem. Javaslat: új `idopont_ido` mező, és a `sync-mailerlite` küldje az órát is (kód-sáv). Addig marad a dátum.
3. **PDF-mellékletek az AC tárhelyén:** a levelekben lévő két PDF (kitöltendő kérdőív stb.) a `content.app-us1.com` címen van, és az AC lemondása után **eltűnik**. → élesítés előtt fel kell tölteni (MailerLite fájlkezelő vagy lassjol.hu/wp-content), és a linket cserélni. Ugyanez a képekre.
4. **Dátum formátum:** a MailerLite a dátummezőt `ÉÉÉÉ-HH-NN` alakban írja ki – tesztlevélben ellenőrizni.

## Chrome-os építés – prompt
> [Szabályok: ne aktiválj workflow-t, ne küldj levelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást. Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.]
> A MailerLite-ban hozz létre két új workflow-t a mellékelt W02 kártya szerint (W02a és W02b): név, trigger, beállítások, és az egy-egy e-mail lépés. A levél tartalmát a **drag & drop szerkesztőben**, a „Saint James alap” sablonból indulva, a megadott blokkterv szerint blokkonként építsd fel (`blokkok/_epites.md` szerint); custom HTML-t ne használj. Ha egy trigger vagy beállítás nem érhető el úgy, ahogy a kártyán áll, állj meg és jelezd. Mentsd mindkettőt, de **ne kapcsold be**. A végén írd ki mindkét workflow URL-jét.

## Ellenőrzés (API)
- Két inaktív workflow: `W02a Online foglalás visszaigazolás`, `W02b Foglalás előtti emlékeztető`
- Teszt: `rendszer_teszt` feliratkozó `idopont_datum` = holnap → W02a azonnal, W02b holnap előtt 10:00-kor (élesítés után)
