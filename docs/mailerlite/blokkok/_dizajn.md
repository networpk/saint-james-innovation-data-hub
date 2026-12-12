# Levél-dizájnrendszer (2026-12-11)
Minden levél ezekből az elemekből épül. Minta: `elonezet/W13b.png` és `elonezet/W11-N3b.png`.

## Alapelvek
- **Egy levél, egy téma, egy gomb.** Egy kérdésre válaszol (pl. fáj-e, mennyi a felépülés, van-e részletfizetés).
- **Ember a képen.** Minden levélben van legalább egy valódi fotó a klinikáról vagy a csapatról. Stock-fotó és kivágott, fehér hátterű portré nem.
- **Csapat, nem egy orvos.** Mivel előre nem tudjuk, ki operál, a csapatot és a folyamatot mutatjuk.
- **Rövid.** 60–150 szó. Ami több, az a weboldalra mutató linkbe megy.
- **Mobilra.** Kép szöveg nélkül, gomb az első képernyőn vagy közvetlenül a lényeg után.
- Tegeződő, meleg hang. Gondolatjel nincs. Ár, hatóanyagnév, ingyenes plasztikai konzultáció nincs.

## Elemek
1. **Fejléc:** logó középen (a sablonból).
2. **Nyitócím (H1, Playfair Display, középre):** maga a kérdés vagy az üzenet, max. 6 szó. Pl. „Kire bízod magad?”, „Megkaptuk, hamarosan hívunk!”.
3. **Bevezető (középre, 1–2 mondat):** megszólítással, a lényeg félkövérrel.
4. **Nyitókép:** valódi fotó, 540 px (a MailerLite ennél szélesebbet nem enged; lekerekített sarok nincs).
5. **Lépések (3 oszlop):** ikonkép 52 px (`kepek/ikonok/`: ikon-kesz, ikon-telefon, ikon-naptar; barna kör fehér jellel, a még előttünk álló lépés fehér kör barna jellel). Emojit ne, mert a színe nem állítható, félkövér cím, egysoros magyarázat. Folyamat bemutatására.
6. **Bézs doboz (#f5ede4):** a levél fő tartalma vagy a gyakori kérdések. Kérdések dőlt Playfair betűvel, idézőjelben.
7. **Idézetkártya:** kerek portré (120 px) balra, dőlt idézet + név + szakterület jobbra. Csak a weboldalon szereplő mondat.
8. **Csapatsor:** `orvosok/plasztika-csapat.png`, alatta egy sor szöveg.
9. **Tényoszlopok (3 oszlop):** nagy szám vagy kulcsszó + rövid magyarázat (2009 óta · 10 év garancia · ISO 9001).
10. **Fő gomb:** telt, #643e3c, fehér szöveg, ige az elején („Időpontot választok”, „Konzultációt kérek”).
11. **Másodlagos gomb:** keretes (fehér háttér, #643e3c keret). Csak ha a fő cél a visszaigazolás, nem a foglalás.
12. **Visszahívás-link:** kisebb betű a gomb alatt: „Inkább beszélnél előbb valakivel? Kérj visszahívást, és munkatársunk felhív.”
13. **Aláírás:** „Üdvözlettel, / a Saint James [szemészeti / plasztikai / esztétikai] csapata”.
14. **Lábléc:** a sablonból.

## Képtár
`kepek/` (ActiveCampaignből) és `kepek/orvosok/` (kerek portrék, csapatsor). Mind a `https://saintjamesalkalamssagi.lovable.app/email/…` címen érhető el a publikálás után.

## Sávos háttér (duotone, 2026-12-11)
A levél szakaszai teljes szélességű, váltakozó hátterű sávokban ülnek. Minta: `elonezet/W13b-duotone.png`.
- **Fehér** `#ffffff`: fejléc, nyitócím, nyitókép, csapat.
- **Világos homok** `#faf6f1`: lépések, gomb és aláírás.
- **Homok** `#f3e9de`: a fő tartalom (kérdések, „így kísérünk végig”, idézetek).
- Két szomszédos sáv sosem azonos színű. Legfeljebb ez a három tónus, más szín nem.
- A sáv a MailerLite-ban a blokk vagy szakasz háttérszíne (Block settings → Background color), teljes szélességben, 24–30 px felső és alsó belső margóval. A külön bézs doboz helyett maga a sáv a háttér.
- A szöveg mindhárom tónuson #333, a címek #3a2a28: a kontraszt mindegyiken megfelelő.
- A lábléc marad a barna `#b39579`.

## Tényblokk (2026-12-12)
A három tényoszlop egységes formája: nagy szám/kulcsszó Playfair Display 30 px #643e3c, alatta kis nagybetűs címke 11 px #b39579, alatta leírás 13 px #5a4a48; az oszlopok között 1 px #dccbb8 elválasztó vonal. Kész HTML: `blokkok/_tenyek-blokk.html`, minta: `elonezet/tenyek-blokk.png`. A tartalom levelenként cserélhető, a forma nem.

## Ikonos oszlopok (2026-12-12)
Előnyök, kedvezmények, „mit kapsz” felsorolások: 3 oszlop, mindegyikben 52 px ikonkép (barna kör, fehér jel), alatta félkövér cím 15 px #3a2a28, alatta leírás 13 px #5a4a48. Kész HTML: `blokkok/_ikon-oszlopok.html`, minta: `elonezet/ikon-oszlopok.png`.
Elérhető ikonok (`/email/ikonok/`): ikon-kesz, ikon-telefon, ikon-naptar, ikon-diak, ikon-auto, ikon-kartya, ikon-tortenet, ikon-garancia, ikon-minoseg.
Szabály: ha az oszlop fő üzenete egy szám (2009, 10 év), a Tényblokk formát használd; ha egy előny vagy lehetőség, az ikonos oszlopot.
