-- Asszisztens-maszkolás támogatása (0048, tervezet, jóváhagyásra).
-- Csak a Lovable Cloud (Supabase) adatbázisra való; a meglévő assistant_conversation és assistant_message táblákra épül. Két új oszlop, nincs adatmódosítás.
--
-- Mire való: az Asszisztens a modellnek álnevesített (maszkolt) másolatot küld; a felhasználó a valós nevet és számot látja.
--   assistant_conversation.alias_map : beszélgetésenként az álnév → valós név térkép (kampány, hirdetés, kulcsszó stb.), hogy a modell
--                                      korábbi körökből származó álnevei a válaszban és a lekérdezési paraméterekben visszafordíthatók legyenek.
--   assistant_message.content_masked : az asszisztens válaszának a modell által írt, álneves (maszkolt) szövege. A következő kör
--                                      történetéhez ez megy a modellnek; a `content` (a valós szöveg) soha.
-- A térkép valós neveket tartalmaz, ezért a meglévő soronkénti védelem (RLS) alatt marad: csak a beszélgetés tulajdonosa látja.
-- Bizalmi modell: mindkét oszlopot a tulajdonos a saját beszélgetésében írhatja (mint a meglévő tartalmat); a kimenő kérést az
-- alkalmazás szivárgás-őre ellenőrzi, ez a végső védelem.
-- A meglévő sorokra: alias_map = '{}', content_masked = null (a null maszkolt szöveg azt jelenti, hogy az üzenet nem kerülhet a modell elé).

alter table public.assistant_conversation
  add column if not exists alias_map jsonb not null default '{}'::jsonb;

alter table public.assistant_message
  add column if not exists content_masked text;

comment on column public.assistant_conversation.alias_map is 'Álnév → valós név térkép a beszélgetéshez (maszkolt AI-hívásokhoz). Valós neveket tartalmaz; csak a tulajdonos látja.';
comment on column public.assistant_message.content_masked is 'A modell által írt, álneves szöveg (a következő kör történetéhez). NULL = nem küldhető a modellnek.';
