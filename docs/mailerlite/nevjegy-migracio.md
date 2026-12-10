# Névjegyek átvitele – felmérés (2026-12-10)

Forrás: ActiveCampaign API, teljes névjegy-export (csak olvasva). Az e-mail címek és nevek **nem** kerülnek a repóba; az export csak a munkamenet ideiglenes tárhelyén van.

## Szűrés (D5 döntés)
Átkerül, aki nincs törölve/anonimizálva, nem pattant vissza véglegesen, legalább egy listán aktív (nem iratkozott le), **és** az elmúlt 12 hónapban (2025-12-10 óta) megnyitott vagy kattintott levelet, **vagy** ebben az időszakban került be / frissült. (Az Apple Mail Privacy Protection álmegnyitásai nem számítanak.)

| Csoport | Fő |
|---|---|
| Összes névjegy | 29 227 |
| Leiratkozott (egy listán sem aktív) | 6 052 |
| Véglegesen visszapattant | 897 |
| 12 hónapja inaktív | 9 084 |
| **Átkerül (aktív)** | **13 194** |

A 13 194 fő a MailerLite ingyenes/kis csomagjainak limitje fölött van: a csomagválasztásnál (D1) ezzel kell számolni.

## Aktívak AC-listánként (egy ember több listán is lehet)
| AC lista | Aktív fő | Javasolt MailerLite-csoport |
|---|---|---|
| 18-44 | 7 433 | ❓ tisztázandó (korcsoport-lista?) |
| Master Contact List | 7 267 | nem kell külön csoport (mindenki) |
| Website Leads - Lassjol.hu | 3 018 | szem_lista_kozos |
| Lássjól - Nyereményjáték 2026 nyár | 1 944 | új: szem_lista_nyeremeny |
| nyereményjáték 1–4. 500 (4 lista) | ~1 816 | új: szem_lista_nyeremeny |
| Lássjól - Online időpontfoglalók | 418 | szem_lista_foglalas |
| Website Leads - Saintjameshungary.hu | 406 | pla_lista_weboldal |
| Website Online teszt kitöltők - Lassjol.hu | 148 | szem_lista_kviz |
| Lezeres-szem-2025-09-01- | 138 | szem_erdeklodes_lezer |
| Nyílt nap időpont nélküliek | 109 | ❓ |
| Lássjól - Szemészeti tájékoztató feliratkozók | 58 | szem_lista_tajekoztato |
| Saint James - Plasztika - Referencia portál feliratkozók | 55 | pla_referenciak |
| Nem kért időpontot műtétre | 28 | ❓ |
| Saint James – 45+ feliratkozók | 13 | ❓ |
| Website Leads - Saintjamesbotox.hu | 4 | kimarad (esztétika) |

**Fontos:** importkor a névjegyek csak csoportba kerülnek, automatizmust nem indítanak (a MailerLite importnál a workflow-k „csatlakozik a csoporthoz” triggere alapból nem fut le importált feliratkozókra – ezt az import beállításánál ellenőrizni kell). Egészségügyi címkék (terhes, tompalátó, dioptria stb.) nem kerülnek át.

## Ütemezés
A teljes import az élesítés napján, friss exporttal (F4b). Előtte 20 fős próbaimport a `rendszer_teszt` csoportba, csak belső címekkel.
