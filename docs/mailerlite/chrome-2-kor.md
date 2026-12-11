# Claude in Chrome – 2. kör: a többi workflow

Másold be egyben a Claude in Chrome-ba, ha a W03 javítása kész. Egy kártyát épít egyszerre, a végén mindig összefoglal.

```
A MailerLite-ban folytatjuk a workflow-k építését. Minden leírás itt van (ezt olvasd, a 'claude/eager-johnson-htm06a' ágon):
https://github.com/networpk/saint-james-innovation-data-hub/tree/claude/eager-johnson-htm06a/docs/mailerlite

SZABÁLYOK: ne aktiváld workflow-t; ne küldj kampányt vagy tesztlevelet; ne importálj, ne törölj feliratkozót; ne változtass fiók-, számlázási vagy domain-beállítást; ne törölj semmit, amit nem te hoztál létre. Ha valami nem úgy néz ki, ahogy a leírás mondja, vagy döntés kell, állj meg és kérdezz. Minden lépés után mentsd a munkát.

ÁLTALÁNOS:
- Feladó minden levélnél: „Saint James Vision and Aesthetics Center”, recepcio@stjameshospital.hu.
- Leveleket csak a drag & drop szerkesztőben, a blokkterv szerint, blokkonként építs (blokkok/_epites.md). Custom HTML-t ne használj. Képeket URL-ről illeszd be.
- Minden levél után ellenőrizd: nincs-e kétszer beillesztett vagy hiányzó blokk a blokktervhez képest.
- A blokktervben jelölt „Saint James alap – szemészet” vagy „– plasztika” sablonból indulj (blokkok/_sablon.md).

0. LÉPÉS – PLASZTIKA SABLON: ha még nincs „Saint James alap – plasztika” sablon, másold le a „Saint James alap” sablont ezen a néven. A fejléc-logó linkje: https://saintjameshungary.hu. A lábléc szövege egyelőre maradjon ugyanaz (cégnév nélkül), az aláírás levelenként a blokktervből jön. Ha a meglévő sablon neve még „Saint James alap”, nevezd át „Saint James alap – szemészet”-re.

SORREND (egyszerre egy kártya, a kártya végén lévő prompt szerint):
1. kartyak/W02-online-foglalas.md (W02a + W02b) – figyelj: mindkettő első lépése az „uzletag = szemeszet” feltétel
2. kartyak/W08-szemeszeti-tajekoztato.md
3. kartyak/W13-visszahivas.md (W13a, W13b, W13c)
4. kartyak/W11-plasztika-nurture.md – minden levél elé a kilépő feltétel (pla_lista_foglalas VAGY pla_allapot_visszahivas → vége)
5. kartyak/W12-plasztika-referenciak.md
6. kartyak/W14-plasztika-foglalas.md (W14a + W14b)
7. kartyak/W18-plasztika-felbehagyott.md
8. kartyak/W15-esztetika-foglalas.md (W15a + W15b)
9. kartyak/W16-esztetika-felbehagyott.md
10. kartyak/W17-esztetika-utokovetes.md – a Google-értékelés gomb linkje egyelőre maradjon üresen/„#”, és jelezd

Ha egy trigger vagy lépéstípus (pl. „mező frissül”, dátum alapú „nappal utána”) nem érhető el, a kártyán leírt tartalékmegoldást használd, és írd le.

Minden kártya után írd ki röviden: a workflow neve és URL-je, kész-e, és mi tért el a leírástól. Utána menj a következőre. A végén egy összesítő listát kérek minden eltérésről és nyitott kérdésről.
```

Ha a Chrome-os Claude megáll és kérdez, a kérdést másold vissza a Claude Code munkamenetbe. Kártyánként a MailerLite API-n ellenőrizzük az eredményt.
