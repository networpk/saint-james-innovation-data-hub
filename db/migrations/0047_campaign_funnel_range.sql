-- Teljesítmény: dátumkorlátos kampány-tölcsér olvasó (0047, tervezet, jóváhagyásra).
-- Csak a Lovable Cloud (Supabase) adatbázisra való. Nem módosít meglévő nézetet vagy adatot; egy index és két új függvény.
--
-- Miért: a mart_campaign_funnel_daily nézet a három alap-táblát (hirdetési teljesítmény, web, esemény) MINDEN lekérdezéskor
-- teljes egészében összesíti, a dátumszűrő csak az eredményre kerül. Egy-két év adatnál ez másodpercekig tart.
-- A campaign_funnel_range(_from, _to) ugyanazt számolja, de már az alap-táblákon szűr a napokra.
--
-- A függvényt a nézet SAJÁT definíciójából generáljuk (pg_get_viewdef), csak a három alap-olvasás kap dátumszűrőt, így a két
-- számítás nem tud szétcsúszni. Ha a horgonyok bármelyike nem található a nézet szövegében, a migráció HIBÁVAL megáll, nem ír
-- félig jó függvényt.
-- FIGYELEM: a függvény a nézet MOSTANI állapotát másolja. A nézet bármilyen későbbi módosítása után újra kell generálni
-- (ennek a fájlnak a DO blokkját újra lefuttatva). A campaign_funnel_range_stale() jelzi, ha ez elmaradt.
--
-- A kliens-kód (funnel-queries.ts) a függvény hiányában a nézetre esik vissza, ezért a kód és a migráció sorrendje szabadon választható.

-- 1) Index a kampány-besoroláshoz / a nézet alap-olvasásához (előbb mérd: EXPLAIN ANALYZE a nézetre a migráció előtt és után).
create index if not exists idx_fadp_campaign_class
  on public.fact_ad_performance_daily (platform, campaign_id, account_id, date desc) include (campaign_name);

-- 2) A dátumkorlátos olvasó.
do $mig$
declare v text; n text; pair text[];
begin
  v := rtrim(pg_get_viewdef('public.mart_campaign_funnel_daily'::regclass, true), E'; \n');
  n := v;
  foreach pair slice 1 in array array[
    ['FROM fact_ad_performance_daily f\s+GROUP BY f\.date, f\.platform, f\.account_id, f\.campaign_id',
     'FROM fact_ad_performance_daily f WHERE f.date BETWEEN _from AND _to GROUP BY f.date, f.platform, f.account_id, f.campaign_id'],
    ['WHERE w\.campaign <> ''''::text', 'WHERE w.campaign <> ''''::text AND w.date BETWEEN _from AND _to'],
    ['WHERE e\.campaign <> ''''::text', 'WHERE e.campaign <> ''''::text AND e.date BETWEEN _from AND _to']
  ] loop
    if n !~ pair[1] then raise exception 'campaign_funnel_range: anchor not found: %', pair[1]; end if;
    n := regexp_replace(n, pair[1], pair[2]);
  end loop;
  execute 'create or replace function public.campaign_funnel_range(_from date, _to date) '
       || 'returns setof public.mart_campaign_funnel_daily language sql stable set search_path = public as $f$ '
       || n || ' $f$';
  -- a generáláskori nézet-definíció ujjlenyomata (a campaign_funnel_range_stale() ezzel veti össze)
  execute format('comment on function public.campaign_funnel_range(date, date) is %L', 'view_md5=' || md5(v));
end
$mig$;

revoke execute on function public.campaign_funnel_range(date, date) from public, anon;
grant execute on function public.campaign_funnel_range(date, date) to authenticated, service_role;

-- 3) Igaz, ha a nézet a függvény generálása óta megváltozott (ilyenkor a DO blokkot újra le kell futtatni).
create or replace function public.campaign_funnel_range_stale() returns boolean
language sql stable set search_path = public as $$
  select coalesce(
    (select obj_description(p.oid, 'pg_proc') <> 'view_md5=' ||
            md5(rtrim(pg_get_viewdef('public.mart_campaign_funnel_daily'::regclass, true), E'; \n'))
       from pg_proc p where p.oid = 'public.campaign_funnel_range(date, date)'::regprocedure),
    true)
$$;
revoke execute on function public.campaign_funnel_range_stale() from public, anon;
grant execute on function public.campaign_funnel_range_stale() to authenticated, service_role;
