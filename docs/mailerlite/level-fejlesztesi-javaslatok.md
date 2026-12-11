# Levél-fejlesztési javaslatok – a végén átbeszélni

Az átépítés **híven** követi az ActiveCampaign-leveleket (tartalmat nem írunk át). Ide gyűjtjük, amit menet közben látunk; az átállás után egyenként eldöntjük, mi változzon.
Számok: AC-kampánystatisztika, 2026-12-10 (kiküldés / egyedi megnyitás / egyedi kattintás / leiratkozás).

## Teljesítmény-áttekintés

| Workflow | Levél | Kiküldés | Megnyitás | Kattintás | Leiratkozás |
|---|---|---|---|---|---|
| W03 Új páciens | 1. Egy lépéssel közelebb… | 5 710 | 65% | **22,2%** | 82 |
| | 2. 5 tény… | 5 232 | 57% | 4,0% | **122** |
| | 3. Következő lépés… | 4 985 | 55% | 4,0% | 79 |
| | 4. Ne maradj le… | 4 978 | 51% | 3,6% | 91 |
| | 5. Ne maradj le… | 4 564 | 47% | 2,8% | 67 |
| W02 Foglalás | Visszaigazolás | 835 | 77% | 37,1% | 13 |
| | Emlékeztető | 287 | 79% | 3,1% | 0 |
| W08 Tájékoztató | Szemészeti tájékoztató | 155 | 72% | 44,5% | 0 |
| W11 Plasztika | 1. Plasztikai beavatkozások… | 941 | 63% | 16,8% | 7 |
| | 2. Amit jó tudnod… | 893 | 64% | 4,6% | 16 |
| | 3. Ismerd meg sebészeinket | 844 | 45% | 2,8% | 16 |
| | 4. Még gondolkodsz? | 812 | 42% | 1,2% | 9 |
| | 5. Tegyük meg a következő lépést | 394 | 43% | 1,5% | 3 |
| W12 Referenciák | 1. Hozzáférés a galériához | 102 | 71% | **61,8%** | 2 |
| | 2. Tedd meg a következő lépést! | 36 | 44% | **0%** | 0 |

## Javaslatok

### Mind a workflow-kra érvényes
1. **Nincs megszólítás.** Egyik élő levél sem használja a keresztnevet (csak `%EMAIL%` volt benne). → „Kedves {$name}!” a levelek elején (a foglaló app küldi a nevet).
2. **Nincs UTM a linkeken.** A levelekből érkező látogatás és foglalás a Hubban nem látszik e-mail forrásként. → minden linkre `utm_source=mailerlite&utm_medium=email&utm_campaign=<workflow>&utm_content=<levél>`.
3. **Hosszú feladónév:** „Saint James Látásjavító, Esztétikai és Plasztikai Központ” – a postafiókban levágódik, és a szemészeti levélnél a „Plasztikai” is látszik. → szemészet: „Saint James Szemészet”, plasztika: „Saint James Plasztika”. **Megoldva (2026-12-11):** a feladónév és a lábléc egységesen „Saint James Vision and Aesthetics Center” (az ÁSZF szerinti márkanév), a láblécben a cégnévvel (Saint James Eye Clinic Hungary Kft.).
4. **Képek és PDF-ek az ActiveCampaign tárhelyén** – az AC lemondása után eltűnnek (ezt az élesítés előtt mindenképp megoldjuk, nem csak javaslat).

### W03 Új páciens (a legnagyobb forgalom)
5. **A 2. levél után a legmagasabb a leiratkozás** (122 fő, 2,3%), és a kattintás 22%-ról 4%-ra esik. → a 2. levél rövidebb, egy konkrét ajánlattal/CTA-val; vagy a 3. („Következő lépés: személyes vizsgálat”) kerüljön előre.
6. **A 4. és 5. levél tárgya azonos** („Ne maradj le – nézzük át együtt a lehetőségeidet.”). → az 5. kapjon új tárgyat (pl. kérdés vagy személyes hang a recepciótól).
7. **Összesen ~441 leiratkozás / ~5 700 belépő (~7,7%)** a sorozat alatt – magas. → kevesebb vagy ritkább levél, illetve aki foglalt, azonnal lépjen ki (ezt a MailerLite-ban a foglalás-ellenőrzés már tudja).
8. A foglalási link a `saintjamesalkalamssagi.lovable.app/idopont` címre mutat. → a foglaló app domain-költözése után saját domainre cserélni.
9. Előnézet elírás: „szakértő csapat , éles látás” (szóköz a vessző előtt) – a kártyán már javítva.

### W02 Foglalás (később a foglaló app küldi, Resenddel)
10. **Csak dátum, óra nincs** a levélben. → az appból küldve pontos idő, orvos, helyszín, naptárba mentés (.ics), módosítás/lemondás link.
11. „**Csatoltan** küldjük a kérdőívet” – valójában link. → szövegjavítás: „Az alábbi linken letöltheti…”.
12. Az emlékeztető kattintása alacsony (3%) – ez rendben van, informáló levél; de érdemes benne a parkolási/útvonal-infót kiemelni (Google Maps link).

### W11 Plasztika
13. **Férfi ág 3 fővel** – a fenntartása nem éri meg. → egy ág, nemre semleges szöveg.
14. **A plasztikai levelek a szemészeti oldalra visznek:** a 2. és 5. levél `lassjol.hu/#idopontfoglalas` linket tartalmaz (szemészeti foglalás). → plasztikai konzultáció-foglalásra cserélni (saintjameshungary.hu vagy a Salonic-foglaló).
15. A 4–5. levél kattintása 1–1,5% – a sorozat vége gyenge. → rövidíteni 3–4 levélre, vagy erősebb ajánlat (pl. ingyenes online konzultáció).

### W12 Referenciák
16. Az 1. levél kiváló (62% kattintás), a **2. levél 0% kattintás** 36 kiküldésből. → a 2. levél CTA-ját és tárgyát átírni; a referencia-galériára utaló folytatás („Nézd meg a hasonló eseteket”) jobban illeszkedne.

### Alvó / nem migrált
17. A „Sikeres műtét” sorozatok 2025 közepe óta nem kapnak belépőt, pedig jól teljesítettek (75–90% megnyitás, Google-értékelés kérése). → érdemes újraindítani egyetlen, orvos szerint személyre szabott workflow-val, a Dokirex-adatból automatikusan triggerelve.
