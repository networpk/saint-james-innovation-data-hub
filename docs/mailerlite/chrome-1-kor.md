# Claude in Chrome – 1. kör: felmérés, alapsablon, W03

Másold be egyben a Claude in Chrome-ba (a Chrome-ban legyél belépve a MailerLite-ba és a GitHubra).

---

Feladat: MailerLite-automatizmusokat építünk egy ActiveCampaign-átálláshoz. Az anyagok a GitHubon vannak:
https://github.com/networpk/saint-james-innovation-data-hub/tree/claude/eager-johnson-htm06a/docs/mailerlite

SZABÁLYOK (mindvégig): ne aktiválj workflow-t; ne küldj kampányt vagy tesztlevelet; ne importálj, ne törölj feliratkozót; ne változtass fiók-, számlázási vagy domain-beállítást; ne törölj semmit, amit nem te hoztál létre. Ha valami nem úgy néz ki, ahogy a leírás mondja, vagy döntés kell, állj meg és kérdezz. Minden lépés után mentsd a munkát.

1. FELMÉRÉS (csak olvasás): írd le táblázatban: csomag neve és feliratkozói limit; jóvá van-e hagyva a fiók / van-e küldési korlátozás; hitelesített feladók és domainek; csoportok és egyedi mezők száma; új automatizmus e-mail lépésénél milyen szerkesztők választhatók (drag & drop / rich text / custom HTML); a drag & drop szerkesztő blokktípusai; a képblokk tud-e képet URL-ről beilleszteni vagy a fájlkezelőbe URL-ről importálni. Próbát ne ments.

2. ALAPSABLON: olvasd el a `blokkok/_epites.md` és `blokkok/_sablon.md` fájlt, és hozd létre a „Saint James alap” drag & drop sablont. A képeket URL-ről vedd (https://saintjamesalkalamssagi.lovable.app/email/…). Mentsd sablonként.

3. W03 WORKFLOW: olvasd el a `kartyak/W03-uj-paciens.md` kártyát, és építsd meg pontosan (név, trigger, lépések, várakozások, feltétel). Az 5 levelet a „Saint James alap” sablonból, a `blokkok/W03-1.md` … `W03-5.md` blokkterv szerint blokkonként építsd; tárgy és előnézet a kártyából. Custom HTML-t ne használj. Mentsd, NE kapcsold be.

A végén add vissza: a felmérés táblázatát, a sablon és a workflow URL-jét, és egy listát mindenről, ami eltért a leírástól vagy kérdéses maradt.
