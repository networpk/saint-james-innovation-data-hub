# Claude in Chrome – indítás és első feladatok

A böngésző-sáv a saját gépeden fut (Claude in Chrome bővítmény). Az építőkártyák ebben a repóban készülnek (`docs/mailerlite/kartyak/`), a Chrome-os Claude ezeket követi.

## 1. Beállítás (egyszer)
1. Chrome-ban telepítsd a **Claude in Chrome** bővítményt (Chrome Web Store → „Claude”), és jelentkezz be a Claude-fiókoddal.
2. Ugyanebben a Chrome-profilban jelentkezz be:
   - MailerLite: https://dashboard.mailerlite.com
   - ActiveCampaign: https://stjameshospital.activehosted.com
3. A bővítmény engedélyeinél a két oldalt engedélyezd. Minden más oldalt hagyj „kérdezzen rá”.
4. Minden feladatot **új lapon** indíts, egy feladat = egy beszélgetés.

## 2. Állandó szabályok (minden Chrome-prompt elejére)
> Szabályok: ne aktiválj workflow-t, ne küldj kampányt vagy tesztlevelet, ne importálj és ne törölj feliratkozót, ne változtass fiók-, számlázási vagy domain-beállítást, az ActiveCampaignben semmit ne módosíts (csak olvasd). Ha egy lépés nem egyezik a leírással, állj meg és írd le az eltérést.

## 3. 1. feladat – MailerLite fiókfelmérés (csak olvasás, ~10 perc)
> [Szabályok fent] Nyisd meg a MailerLite-ot. Írd le: (1) a csomag nevét és a feliratkozói limitet (Settings → Billing, csak olvasd), (2) a fiók jóvá van-e hagyva / van-e figyelmeztetés küldési korlátozásról, (3) hitelesített feladó e-mail címek és domainek listáját, (4) meglévő csoportokat és egyedi mezőket, (5) új automatizmusnál egy levél létrehozásakor milyen szerkesztők választhatók (drag & drop, rich text, custom HTML), és a drag & drop szerkesztőben milyen blokktípusok vannak (szöveg, kép, gomb, közösségi ikonok, elválasztó, lábléc) – a próbát ne mentsd, lépj ki mentés nélkül. Az eredményt táblázatban add vissza.

## 4. 2. feladat – ActiveCampaign automatizmus-szerkezet kiolvasása (csak olvasás)
Akkor kell, ha az ActiveCampaign API-kapcsolat nem jön létre; egyébként a szerkezetet API-val olvasom ki.
> [Szabályok fent] Nyisd meg az ActiveCampaignben az Automations listát, és sorban nyisd meg ezeket (csak megnézni): 72, 105, 95, 97, 83. Mindegyiknél írd le lépésről lépésre a teljes folyamatot: trigger(ek) pontos beállítása, minden Wait (időtartam vagy feltétel), If/Else feltétel és ágai, Goal, címke/lista műveletek, Send email (a levél neve és tárgya), egyéb műveletek. Behúzással jelöld az ágakat. Ne kattints semmilyen mentés, aktiválás vagy szerkesztés gombra.

Az eredményt másold vissza a Claude Code munkamenetbe – ebből készülnek a W01–W05 építőkártyák.
