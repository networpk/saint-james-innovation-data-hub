# Saint James alap – sablon (MailerLite drag & drop)

> **Két változat kell (terv, D10):** „Saint James alap – szemészet” és „Saint James alap – plasztika”. A kettő csak a láblécben tér el: a szemészetiben a Saint James Eye Clinic Hungary Kft., a plasztikaiban az esztétikai cég neve és címe áll (a cégnevek a jogi jóváhagyás után kerülnek be; addig a lábléc a márkanevet mutatja). Jóváhagyás utáni lábléc-szöveg:
> - szemészet: „Saint James Vision and Aesthetics Center · Saint James Eye Clinic Hungary Kft. · 1034 Budapest, Bécsi út 68-84. · +36 1 788 2927”
> - plasztika: „Saint James Vision and Aesthetics Center · Saint James Aesthetic Kft. · 1034 Budapest, Bécsi út 68-84. · +36 1 788 2927”. W02, W03, W08 → szemészeti; W11, W12 → plasztikai.

Egyszer kell megépíteni (Templates → Create template → Drag & drop), utána minden levél ebből indul.

## Fejléc
- **Kép:** `https://saintjamesalkalamssagi.lovable.app/email/img-65bb14f157.png` — link: https://saintjameshungary.hu/ | width:

## Tartalom
- (üres – ide jönnek a levél blokkjai)

## Lábléc
- **Szöveg:** Üdvözlettel, / **Saint James Vision and Aesthetics Center**
- **Kép:** `https://saintjamesalkalamssagi.lovable.app/email/img-65bb14f157.png` — link: https://saintjameshungary.hu/ | width:
- **Közösségi ikonok:** Facebook (https://www.facebook.com/saintjameshungary), Instagram (https://www.instagram.com/saintjameshungary/), YouTube (https://www.youtube.com/@saintjameshungary_yt), TikTok (https://www.tiktok.com/@saintjameshungary)
- **Szöveg:** Sent to: {$email}
- **Szöveg:** [Unsubscribe]({$unsubscribe})
- **Szöveg:** Saint James Vision and Aesthetics Center · 1034 Budapest, Bécsi út 68-84. · +36 1 788 2927

## Stílus
- Betűtípusok: címsor **Playfair Display**, szöveg **Work Sans** (ha a MailerLite-ban nincs, a legközelebbi: Georgia / Arial)
- Gomb: a forrás-HTML színeivel (lásd `levelek/W03-1.html`, `es-button` stílus) – a Chrome-os Claude olvassa ki onnan a háttér- és szövegszínt
- Tartalomszélesség: 650 px
- A lábléc a MailerLite saját lábléc-blokkja; az adatait a fiókból veszi. Beállítandó (Account settings → Company / fiók adatai):
  - Cégnév: **Saint James Vision and Aesthetics Center** – Kft-nevet NEM írunk ki, amíg az adatkezelési tájékoztató alapján nem tisztázott, melyik cég az adatkezelő (az AC-ban sem szerepelt Kft a láblécben 2025 közepe óta)
  - Cím: **1034 Budapest, Bécsi út 68-84.**, Magyarország
- A lábléc-blokk szövegei magyarul (a blokkban átírva, ha a fiók nyelve nem állítható magyarra):
  - „Azért kapod ezt a levelet, mert feliratkoztál a Saint James hírlevelére vagy időpontot kértél nálunk.”
  - „Leiratkozás” (a {$unsubscribe} link), „Megnyitás böngészőben” csak a láblécben
- **A levél tetején nincs „Böngészőben megnyitás” sor** (2026-12-12): a sablon felső Preheader-blokkja rejtett (a MailerLite-ban a kuka ikon elrejti, nem törli). Új levélnél ne kapcsold vissza.
- Közösségi ikonok: Facebook, Instagram, YouTube és TikTok, a linkek a 18. sorban. A TikTok-ikon a MailerLite közösségi blokkjában külön hozzáadható (Social links → + TikTok).
- A lábléc háttérszíne maradhat a barna (#b39579 körül), a szöveg fehér


## Esztétika (2026-12-11)
Az esztétikai levelek (W13c, W15, W16, W17) a **plasztika** sablonváltozatot használják (Saint James Aesthetic Kft. lábléc a D10 jogi döntés után), csak az aláírás más: „a Saint James esztétikai csapata”.
