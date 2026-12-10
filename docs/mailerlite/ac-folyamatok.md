# ActiveCampaign aktív automatizmusok – folyamatleírás

Forrás: AC API export, 2026-12-10. Csak szerkezet és levéltárgyak, személyes adat nincs.

> A HA/VÁR-feltételek szegmens-tartalmát az AC API nem adja ki (csak a szegmens azonosítóját). Ezeket az ágak leveleiből és a címkékből következtetjük ki az építőkártyákon.

## AC #72 – Vizsgálat visszajelző email 2023. március  (státusz 1, belépett 12645, többszöri belépés: 1)
- TRIGGER: címkét kap: mail-trigger
- [1059] START
  - [1390] EGYÉBKÉNT
    - [1391] LEVÉL: „Your application was received” (kampány 225, message 227)
  - [1389] HA (szegmens 565 „”)
    - [1061] EGYÉBKÉNT
    - [1060] HA (szegmens 403 „”)
      - [1097] EGYÉBKÉNT
        - [1099] EGYÉBKÉNT
          - [1101] LEVÉL: „Jelentkezését megkaptuk” (kampány 176, message 176)
          - [1102] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
        - [1098] HA (szegmens 414 „”)
          - [1100] LEVÉL: „Jelentkezését megkaptuk” (kampány 175, message 175)
          - [1103] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
      - [1096] HA (szegmens 413 „”)
        - [1063] EGYÉBKÉNT
          - [1067] EGYÉBKÉNT
            - [1071] EGYÉBKÉNT
              - [1075] EGYÉBKÉNT
              - [1074] HA (szegmens 407 „”)
                - [1077] EGYÉBKÉNT
                  - [1081] EGYÉBKÉNT
                    - [1085] EGYÉBKÉNT
                      - [1092] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 184, message 184)
                      - [1093] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
                    - [1084] HA (szegmens 411 „”)
                      - [1090] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 183, message 183)
                      - [1091] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
                  - [1080] HA (szegmens 409 „”)
                    - [1083] EGYÉBKÉNT
                      - [1088] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 182, message 182)
                      - [1089] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
                    - [1082] HA (szegmens 410 „”)
                      - [1086] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 181, message 181)
                      - [1087] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
                - [1076] HA (szegmens 408 „”)
                  - [1078] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 180, message 180)
                  - [1079] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
            - [1070] HA (szegmens 406 „”)
              - [1072] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 179, message 179)
              - [1073] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
          - [1066] HA (szegmens 405 „”)
            - [1068] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 178, message 178)
            - [1105] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat
        - [1062] HA (szegmens 404 „”)
          - [1064] LEVÉL: „Online alkalmassági teszt eredménye” (kampány 177, message 177)
          - [1065] −CÍMKE online-teszt, terhes, nemterhes, nemtompalato, tompalato, teszt-v2, tavollato, kozellato, mail-trigger, vizsgalat

## AC #10 – Lézeres remarketing  (státusz 1, belépett 7419, többszöri belépés: 1)
- TRIGGER: címkét kap: nemvizsgalat
- [242] START
  - [361] VÁR 1 hour
  - [363] EGYÉBKÉNT
  - [362] HA (szegmens a10ce8c1-43bb-43f4-ba08-697db1cf0885 „”)
    - [243] VÁR 7 day
    - [312] EGYÉBKÉNT
      - [313] UGRÁS → blokk 306
    - [311] HA (szegmens 138 „Segment of Lézeres remarketing”)
      - [244] LEVÉL: „Míg ezt a levelünket elolvasod, lézeres látásjavításod sikerrel befejeződött volna” (kampány 43, message 45)
      - [253] VÁR 7 day
      - [259] EGYÉBKÉNT
        - [308] UGRÁS → blokk 306
      - [258] HA (szegmens 128 „Segment of Automation 5”)
        - [254] LEVÉL: „Lézeres látásjavítás érzéstelenítés: pár csepp szemcsepp, zéró injekció” (kampány 44, message 46)
        - [257] VÁR 7 day
        - [262] EGYÉBKÉNT
          - [263] UGRÁS → blokk 306
        - [261] HA (szegmens 130 „Segment of Automation 5”)
          - [264] LEVÉL: „A lézeres látásjavítás steril műtőben történik. NÁLUNK igen.” (kampány 45, message 47)
          - [267] VÁR 7 day
          - [269] EGYÉBKÉNT
            - [270] UGRÁS → blokk 306
          - [268] HA (szegmens 131 „Segment of Automation 5”)
            - [271] LEVÉL: „"Éles volt minden, de azonnal, 20 perc alatt"” (kampány 46, message 48)
            - [274] VÁR 7 day
            - [276] EGYÉBKÉNT
              - [277] UGRÁS → blokk 306
            - [275] HA (szegmens 132 „Segment of Automation 5”)
              - [278] LEVÉL: „“Tegnap megkaptam a Contoura Vision kezelést, ma tökéletesen látok! ”” (kampány 47, message 49)
              - [281] VÁR 7 day
              - [283] EGYÉBKÉNT
                - [284] UGRÁS → blokk 306
              - [282] HA (szegmens 133 „Segment of Automation 5”)
                - [285] LEVÉL: „Amit tudni akarsz a 150%-os látóélességről...” (kampány 48, message 50)
                - [290] VÁR 7 day
                - [292] EGYÉBKÉNT
                  - [293] UGRÁS → blokk 306
                - [291] HA (szegmens 134 „Segment of Automation 5”)
                  - [294] LEVÉL: „Megtiszteltetés, ha Szemészeti Központunk vezetőjeként segíthetek Önnek” (kampány 49, message 51)
                  - [301] VÁR 7 day
                  - [907] EGYÉBKÉNT
                    - [909] UGRÁS → blokk 306
                  - [906] HA (szegmens 354 „”)
                    - [905] VÁR 7 day
                    - [951] LEVÉL: „Íme az egyetlen hazai FDA és CE minősítésű lézeres látásjavítás!” (kampány 158, message 158)
                    - [303] EGYÉBKÉNT
                      - [306] CÉL „Vizsgálatra jelentkezett” (szegmens 136, nem teljesül: continue)
                      - [307] UGRÁS → blokk 304
                    - [302] HA (szegmens 135 „Segment of Automation 5”)

## AC #95 – Lassjol-Új-Páciens-Flow  (státusz 1, belépett 5723, többszöri belépés: 1)
- TRIGGER: feliratkozik listára: 0
- [1477] START
  - [1638] MEZŐ „Státusz” := 
  - [1542] +CÍMKE 
  - [1478] LEVÉL: „Egy lépéssel közelebb az élesebb látáshoz” (kampány 320, message 323)
  - [1479] VÁR 2 day
  - [1480] LEVÉL: „5 tény, ami segíthet, hogy visszanyerd látásod” (kampány 321, message 324)
  - [1481] VÁR 2 day
  - [1482] LEVÉL: „Következő lépés: személyes alkalmassági vizsgálat” (kampány 322, message 325)
  - [1483] VÁR amíg feltétel (szegmens 5257e692-4c5a-4a5d-b3f5-beb4c6faa486), max 1 day [nolimit]
  - [1485] EGYÉBKÉNT
  - [1484] HA (szegmens 48fe6c1f-6c7e-4e04-ae3c-adc7790213a0 „”)
    - [1486] LEVÉL: „Ne maradj le – nézzük át együtt a lehetőségeidet.” (kampány 323, message 326)
    - [1487] VÁR amíg feltétel (szegmens 599), max 7 day [forupto]
    - [1489] EGYÉBKÉNT
      - [1490] LEVÉL: „Ne maradj le – nézzük át együtt a lehetőségeidet.” (kampány 324, message 327)
      - [1491] VÁR amíg feltétel (szegmens 601), max 7 day [forupto]
      - [1493] EGYÉBKÉNT
        - [1494] UNSUB {"listid": ["-1"]}
      - [1492] HA (szegmens 602 „Segment of automation 94”)
        - [1632] CÉL „levelezés leáll” (szegmens 629, nem teljesül: continue)
    - [1488] HA (szegmens 600 „Segment of automation 94”)

## AC #92 – Automation for reading "Mellplasztika"  (státusz 1, belépett 5350, többszöri belépés: 1)
- TRIGGER: read {} rel=299
- [1434] START

## AC #88 – vizsgálatra jelentkezők 2024.ősz  (státusz 1, belépett 2437, többszöri belépés: 1)
- TRIGGER: címkét kap: vizsgalat
- [1416] START
  - [1417] LEVÉL: „Megkaptuk regisztrációját” (kampány 254, message 261)
  - [1431] −CÍMKE 

## AC #98 – St James-Plasztika-Flow  (státusz 1, belépett 943, többszöri belépés: 1)
- TRIGGER: feliratkozik listára: Website Leads - Saintjameshungary.hu
- [1516] START
  - [1639] MEZŐ „Státusz” := 
  - [1528] EGYÉBKÉNT
    - [1530] LEVÉL: „Plasztikai beavatkozások egyedi igényekre szabva” (kampány 338, message 339)
    - [1531] VÁR 3 day
    - [1534] LEVÉL: „Amit jó tudnod, mielőtt döntesz a beavatkozásról” (kampány 340, message 340)
    - [1536] VÁR 7 day
    - [1537] LEVÉL: „Ismerd meg plasztikai sebészeinket ” (kampány 342, message 341)
    - [1538] VÁR 3 day
    - [1539] LEVÉL: „Még gondolkodsz a beavatkozáson? Segítünk dönteni.” (kampány 344, message 342)
    - [1540] VÁR 7 day
    - [1541] LEVÉL: „Tegyük meg a következő lépést – veled együtt” (kampány 346, message 343)
  - [1527] HA (szegmens 611 „”)
    - [1529] LEVÉL: „Első lépések a magabiztos megjelenés felé” (kampány 336, message 338)
    - [1532] VÁR 3 day
    - [1543] LEVÉL: „Amit jó tudnod, mielőtt döntesz a beavatkozásról” (kampány 348, message 344)
    - [1544] VÁR 7 day
    - [1545] LEVÉL: „Ismerd meg plasztikai sebészeinket ” (kampány 349, message 345)
    - [1546] VÁR 3 day
    - [1547] LEVÉL: „Még gondolkodsz a beavatkozáson? Segítünk dönteni.” (kampány 350, message 346)
    - [1548] VÁR 7 day
    - [1549] LEVÉL: „Tegyük meg a következő lépést – veled együtt” (kampány 351, message 347)

## AC #105 – Online időpontfoglalás  (státusz 1, belépett 835, többszöri belépés: 0)
- TRIGGER: field {"field": "42", "changes": "ever", "value": "", "action": "addupdate", "accountfield": false, "dealfield": false, "from": "any", "fromValue": "", "fro rel=0
- [1645] START
  - [1647] LEVÉL: „Online foglalás visszaigazoló email 📅” (kampány 434, message 447)
  - [1648] VÁR amíg feltétel (szegmens 676), max None None [continue]
  - [1649] LEVÉL: „Emlékeztető: holnap várjuk szemészeti vizsgálatra 📅” (kampány 435, message 448)

## AC #45 – Sikeres Műtét (Lézer)  (státusz 1, belépett 714, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlezer
- [611] START
  - [612] VÁR 1 day
  - [614] LEVÉL: „Gyorsítsd meg gyógyulásod, őrizd meg éles látásod!” (kampány 116, message 120)
  - [615] VÁR 6 day
  - [616] LEVÉL: „Segíts minket és a gyógyulni vágyókat értékeléseddel a Google-on!” (kampány 117, message 121)
  - [617] VÁR 21 day

## AC #83 – Ő fog jelentkezni  (státusz 1, belépett 508, többszöri belépés: 1)
- TRIGGER: címkét kap: ofogjelentkezni
- [1380] START
  - [1381] LEVÉL: „Köszönjük érdeklődését” (kampány 222, message 224)
  - [1382] VÁR 7 day

## AC #46 – Sikeres Műtét (Lencse)  (státusz 1, belépett 365, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlencse
- [620] START
  - [621] VÁR 1 day
  - [622] LEVÉL: „Óvja meg éles látását, ezek figyelembevételével - Köszönjük, hogy klinikánk választotta” (kampány 124, message 126)
  - [623] VÁR 6 day
  - [624] LEVÉL: „Kérjük segítse munkánkat és támogasson minket Google-en!” (kampány 121, message 124)
  - [625] VÁR 28 day

## AC #103 – Szemészeti tájékoztató  (státusz 1, belépett 155, többszöri belépés: 1)
- TRIGGER: feliratkozik listára: Lássjól - Szemészeti tájékoztató feliratkozók
- [1636] START
  - [1637] LEVÉL: „Szemészeti tájékoztató” (kampány 408, message 413)

## AC #76 – Sikeres Műtét (Lézer) KRISTÓF  (státusz 1, belépett 139, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlezerkristóf
- [1324] START
  - [1325] VÁR 5 minute
  - [1326] LEVÉL: „Gyorsítsd meg gyógyulásod, őrizd meg éles látásod!” (kampány 188, message 196)
  - [1327] VÁR 6 day
  - [1328] LEVÉL: „Segíts minket és a gyógyulni vágyókat értékeléseddel a Google-on!” (kampány 189, message 197)
  - [1329] VÁR 21 day
  - [1330] LEVÉL: „Visszakaptad éles látásod? Most többet is visszakaphatsz!” (kampány 191, message 198)

## AC #102 – Saint James -Plasztika-Referenciák feliratkozó flow  (státusz 1, belépett 102, többszöri belépés: 1)
- TRIGGER: feliratkozik listára: Saint James - Plasztika - Referencia porál feliratkozók
- [1634] START
  - [1635] LEVÉL: „Hozzáférés a referencia galériához 🖼️” (kampány 397, message 397)
  - [1650] VÁR 2 day
  - [1651] LEVÉL: „Tedd meg a következő lépést!” (kampány 436, message 449)

## AC #79 – Sikeres Műtét (Lencse)Kristóf  (státusz 1, belépett 59, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlencsekristof
- [1348] START
  - [1349] VÁR 5 minute
  - [1350] LEVÉL: „Óvja meg éles látását, ezek figyelembevételével - Köszönjük, hogy klinikánk választotta” (kampány 204, message 208)
  - [1351] VÁR 6 day
  - [1352] LEVÉL: „Kérjük segítse munkánkat és támogasson minket Google-en!” (kampány 201, message 206)
  - [1353] VÁR 28 day
  - [1354] LEVÉL: „Szeretne visszakapni műtéte árából?” (kampány 203, message 207)

## AC #77 – Sikeres Műtét (Lézer) Erika  (státusz 1, belépett 47, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlezererika
- [1332] START
  - [1333] VÁR 5 minute
  - [1334] LEVÉL: „Gyorsítsd meg gyógyulásod, őrizd meg éles látásod!” (kampány 192, message 199)
  - [1335] VÁR 6 day
  - [1336] LEVÉL: „Segíts minket és a gyógyulni vágyókat értékeléseddel a Google-on!” (kampány 193, message 200)
  - [1337] VÁR 21 day
  - [1338] LEVÉL: „Visszakaptad éles látásod? Most többet is visszakaphatsz” (kampány 195, message 201)

## AC #97 – Lassjol-mar-volt-vizsgalaton-Flow  (státusz 1, belépett 41, többszöri belépés: 1)
- TRIGGER: címkét kap: lézerrealkalmas
- TRIGGER: címkét kap: lencsérealkalmas
- [1496] START
  - [1551] EGYÉBKÉNT
    - [1561] MEZŐ „Beavatkozás neve” := Látásjavító lencseműtét
    - [1554] LEVÉL: „Jó hír: alkalmas vagy a kezelésre” (kampány 353, message 349)
    - [1553] VÁR 7 day
    - [1556] LEVÉL: „Amit mindenképp tudnod kell, mielőtt döntesz” (kampány 354, message 350)
    - [1564] VÁR 7 day
    - [1558] LEVÉL: „Utolsó üzenet -egy ajándékkal” (kampány 355, message 351)
    - [1568] CÉL „levelezés leáll” (szegmens 616, nem teljesül: continue)
  - [1550] HA (szegmens 612 „”)
    - [1560] MEZŐ „Beavatkozás neve” := Lézeres látásjavítás
    - [1499] LEVÉL: „Jó hír: alkalmas vagy a kezelésre” (kampány 326, message 329)
    - [1498] VÁR 7 day
    - [1501] LEVÉL: „Amit mindenképp tudnod kell, mielőtt döntesz” (kampány 327, message 330)
    - [1565] VÁR 7 day
    - [1514] LEVÉL: „Utolsó üzenet -egy ajándékkal” (kampány 330, message 333)
    - [1566] CÉL „levelezés leáll” (szegmens 614, nem teljesül: continue)

## AC #78 – Sikeres Műtét (Lézer) Lóri  (státusz 1, belépett 40, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlezerlori
- [1340] START
  - [1341] VÁR 5 minute
  - [1342] LEVÉL: „Gyorsítsd meg gyógyulásod, őrizd meg éles látásod!” (kampány 196, message 202)
  - [1343] VÁR 6 day
  - [1344] LEVÉL: „Segíts minket és a gyógyulni vágyókat értékeléseddel a Google-on!” (kampány 197, message 203)
  - [1345] VÁR 21 day
  - [1346] LEVÉL: „Visszakaptad éles látásod? Most visszakaphatsz többet is!” (kampány 199, message 204)

## AC #82 – Sikeres Műtét (Lencse) Lóri  (státusz 1, belépett 19, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlencselori
- [1372] START
  - [1373] VÁR 5 minute
  - [1374] LEVÉL: „Óvja meg éles látását, ezek figyelembevételével - Köszönjük, hogy klinikánk választotta” (kampány 219, message 220)
  - [1375] VÁR 6 day
  - [1376] LEVÉL: „Kérjük segítse munkánkat és támogasson minket Google-en!” (kampány 216, message 218)
  - [1377] VÁR 28 day
  - [1378] LEVÉL: „Szeretné visszakapni műtéte árát? Nálunk lehetséges” (kampány 218, message 219)

## AC #81 – Sikeres Műtét (Lencse) Éva  (státusz 1, belépett 11, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlencseeva
- [1364] START
  - [1365] VÁR 5 minute
  - [1366] LEVÉL: „Óvja meg éles látását, ezek figyelembevételével - Köszönjük, hogy klinikánk választotta” (kampány 214, message 216)
  - [1367] VÁR 6 day
  - [1368] LEVÉL: „Kérjük segítse munkánkat és támogasson minket Google-en!” (kampány 211, message 214)
  - [1369] VÁR 28 day
  - [1370] LEVÉL: „Szeretné visszakapni műtéte árát? Nálunk lehetséges” (kampány 213, message 215)

## AC #80 – Sikeres Műtét (Lencse)Erika  (státusz 1, belépett 3, többszöri belépés: 1)
- TRIGGER: címkét kap: sikeresmutetlencseerika
- [1356] START
  - [1357] VÁR 5 minute
  - [1358] LEVÉL: „Óvja meg éles látását, ezek figyelembevételével - Köszönjük, hogy klinikánk választotta” (kampány 209, message 212)
  - [1359] VÁR 6 day
  - [1360] LEVÉL: „Kérjük segítse munkánkat és támogasson minket Google-en!” (kampány 206, message 210)
  - [1361] VÁR 28 day
  - [1362] LEVÉL: „Szeretné visszakapni műtéte árát? Nálunk lehetséges” (kampány 208, message 211)

## AC #59 – Lencsés remarketing  (státusz 1, belépett 1, többszöri belépés: 1)
- TRIGGER: címkét kap: tesztkitoltes
- [854] START
  - [855] VÁR 1 hour
  - [857] EGYÉBKÉNT
    - [899] UGRÁS → blokk 0
  - [856] HA (szegmens 5bbf1a3a-b791-4801-8976-809300a310dd „”)
    - [896] VÁR 7 day
    - [900] LEVÉL: „"A színpadon el nem tudtam képzelni az életemet szemüveg nélkül". Eddig. 🥰” (kampány 147, message 148)
    - [898] EGYÉBKÉNT
      - [895] UGRÁS → blokk 888
    - [897] HA (szegmens 353 „Segment of Lézeres remarketing”)
      - [892] VÁR 7 day
      - [894] EGYÉBKÉNT
        - [862] UGRÁS → blokk 889
      - [893] HA (szegmens 352 „Segment of Automation 5”)
        - [901] LEVÉL: „“Csak ajánlani tudom, mindenki nagyon kedves és segítőkész, profizmus felső fokon!” 😍” (kampány 148, message 149)
        - [859] VÁR 7 day
        - [861] EGYÉBKÉNT
          - [867] UGRÁS → blokk 889
        - [860] HA (szegmens 345 „Segment of Automation 5”)
          - [902] LEVÉL: „"Élesen szeretnék látni minden távolságra, egyszer és mindenkorra"” (kampány 149, message 150)
          - [864] VÁR 7 day
          - [866] EGYÉBKÉNT
            - [872] UGRÁS → blokk 889
          - [865] HA (szegmens 346 „Segment of Automation 5”)
            - [903] LEVÉL: „A lencsés látásjavítás a világ egyik leggyakrabban alkalmazott műtéti eljárása” (kampány 150, message 151)
            - [869] VÁR 7 day
            - [871] EGYÉBKÉNT
              - [877] UGRÁS → blokk 889
            - [870] HA (szegmens 347 „Segment of Automation 5”)
              - [904] LEVÉL: „"Barátságos hangulatban a gyógyítás hatékonyabb és a gyógyulás is könnyebb"” (kampány 151, message 152)
              - [874] VÁR 7 day
              - [876] EGYÉBKÉNT
                - [882] UGRÁS → blokk 889
              - [875] HA (szegmens 348 „Segment of Automation 5”)
                - [879] VÁR 7 day
                - [881] EGYÉBKÉNT
                  - [887] UGRÁS → blokk 889
                - [880] HA (szegmens 349 „Segment of Automation 5”)
                  - [884] VÁR 5 day
                  - [886] EGYÉBKÉNT
                    - [889] CÉL „Vizsgálatra jelentkezett” (szegmens 351, nem teljesül: continue)
                    - [890] UGRÁS → blokk 888
                  - [885] HA (szegmens 350 „Segment of Automation 5”)

## AC #91 – értékeljen minket  (státusz 1, belépett 0, többszöri belépés: 1)
- TRIGGER: címkét kap: megjelentvizsgalaton
- [1432] START
  - [1433] LEVÉL: „Értékeljen minket!” (kampány 275, message 280)
