# Saint James alap – sablon (MailerLite drag & drop)

Egyszer kell megépíteni (Templates → Create template → Drag & drop), utána minden levél ebből indul.

## Fejléc
- **Kép:** `https://saintjamesalkalamssagi.lovable.app/email/img-65bb14f157.png` — link: https://saintjameshungary.hu/ | width:

## Tartalom
- (üres – ide jönnek a levél blokkjai)

## Lábléc
- **Szöveg:** Üdvözlettel, / **Saint James Vision and **
- **Szöveg:** **Aesthetics Center**
- **Kép:** `https://saintjamesalkalamssagi.lovable.app/email/img-65bb14f157.png` — link: https://saintjameshungary.hu/ | width:
- **Közösségi ikonok:** Fb (https://facebook.com/saintjameshungary), Ig (https://instagram.com/saintjameshungary)
- **Szöveg:** Sent to: {$email}
- **Szöveg:** [Unsubscribe]({$unsubscribe})
- **Szöveg:** Saint James Vision and Aesthetics Center · 1034 Budapest, Bécsi út 68–84. · +36 1 788 2927

## Stílus
- Betűtípusok: címsor **Playfair Display**, szöveg **Work Sans** (ha a MailerLite-ban nincs, a legközelebbi: Georgia / Arial)
- Gomb: a forrás-HTML színeivel (lásd `levelek/W03-1.html`, `es-button` stílus) – a Chrome-os Claude olvassa ki onnan a háttér- és szövegszínt
- Tartalomszélesség: 650 px
- A lábléc a MailerLite saját lábléc-blokkja; az adatait a fiókból veszi. Beállítandó (Account settings → Company / fiók adatai):
  - Cégnév: **Saint James Vision and Aesthetics Center** – Kft-nevet NEM írunk ki, amíg az adatkezelési tájékoztató alapján nem tisztázott, melyik cég az adatkezelő (az AC-ban sem szerepelt Kft a láblécben 2025 közepe óta)
  - Cím: **1034 Budapest, Bécsi út 68–84.**, Magyarország
- A lábléc-blokk szövegei magyarul (a blokkban átírva, ha a fiók nyelve nem állítható magyarra):
  - „Azért kapod ezt a levelet, mert feliratkoztál a Saint James hírlevelére vagy időpontot kértél nálunk.”
  - „Leiratkozás” (a {$unsubscribe} link), „Böngészőben megnyitás” ha van
- Közösségi ikonok: Facebook https://facebook.com/saintjameshungary, Instagram https://instagram.com/saintjameshungary; a YouTube ikont töröld, ha nincs csatorna, vagy add meg a csatorna linkjét
- A lábléc háttérszíne maradhat a barna (#b39579 körül), a szöveg fehér
