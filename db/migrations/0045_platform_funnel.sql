-- Platform-minőség: a leadek lépcsője hirdetési platformonként (Google / Meta / TikTok / egyéb fizetett / organikus / direkt-ismeretlen).
-- Csak a Lovable Cloud (Supabase) adatbázisra való; a 0024 (lead_journey), 0033 (lead_channel), 0037 (fact_dokirex_billing) és a 0042 (CRM-oszlopok) után fut.
-- Additív: meglévő tábla, nézet és függvény nem változik. Csak riport: semmit nem küld vissza a platformoknak, és nem ír adatot.
--
-- Mit mér (személy szinten, a személy ELSŐ leadjének platformja szerint, mint a Lead-epizódoknál; egy személy egyszer számít):
--   kezelve       = a recepció a CRM-ben bármilyen státuszt rögzített (a CRM 2026-10-13-án indult: korábbi leadeknél a kezelés és a recepciós foglalás nem látszik)
--   online foglalt = a lead_journey szerint „foglalt" (Dokirex-azonosító VAGY rögzített időpont VAGY „Kész" lépés, nem visszahívás; 0024)
--   recepción beírt = a CRM-státusz kategóriája „beirva" (a telefonos foglalás; ehhez NINCS Dokirex-azonosító, ezért a megjelenésük nem követhető)
--   foglalt összesen = online foglalt VAGY recepción beírt
--   számlázott = az online foglalás Dokirex-azonosítójához van számlázási sor (fact_dokirex_billing): a megjelenés ALSÓ becslése (ingyenes vizit nem számlázódik),
--                csak a már lezajlott időpontokra, csak az online foglalásokra
-- Érési idő: csak a legalább p_min_age_days napnál régebbi leadek számítanak (a foglalási ablak hosszú). A költség ugyanerre az időszakra vonatkozik.
-- Fontos korlátok: az „Ismeretlen / direkt" nagy; a platformok attribúciója nem egyforma pontosságú (a Google automatikus címkézése a leggyorsabb, a Meta és a TikTok
-- elveszíthet kattintási azonosítót); a Meta fbclid-je organikus kattintásnál is megjelenik, ezért a social/organic/referral/email közeg nem számít Metának.

-- 1) Lead-szintű platform-besorolás (csak a függvények és a service_role olvassák: lead-szintű adat nem megy a felületi szerepköröknek).
create or replace view public.lead_platform with (security_invoker = true) as
select j.lead_id, j.created_at, j.day, j.business_line, coalesce(j.person_key, j.lead_id::text) as pk,
       j.outcome, j.booking_date, j.dokirex_booking_id,
       f.crm_status, f.crm_status_category,
       case
         when j.click_id_type = 'ttclid' or lower(coalesce(j.utm_source, '')) like 'tiktok%' then 'tiktok'
         when (j.click_id_type = 'fbclid' or lower(coalesce(j.utm_source, '')) in ('facebook', 'fb', 'ig', 'instagram', 'meta'))
              and lower(coalesce(j.utm_medium, '')) not in ('organic', 'social', 'referral', 'email', 'newsletter') then 'meta'
         when (j.click_id_type = 'gclid' or lower(coalesce(j.utm_source, '')) = 'google')
              and lower(coalesce(j.utm_medium, '')) not in ('organic', 'social', 'referral', 'email', 'newsletter') then 'google'
         when c.channel in ('organic_search', 'organic_social', 'own_site', 'referral')
              or lower(coalesce(j.utm_medium, '')) in ('organic', 'social', 'referral', 'email', 'newsletter') then 'organikus'
         when c.channel in ('paid', 'paid_unattributed') then 'egyeb_fizetett'
         else 'direkt_ismeretlen' end as platform
from public.lead_journey j
join public.fact_lead f on f.lead_id = j.lead_id
left join public.lead_channel c on c.lead_id = j.lead_id
where j.lead_type = 'idopontfoglalas' and j.submitted is true;
revoke all on public.lead_platform from public, anon, authenticated;
grant select on public.lead_platform to service_role;

-- 2) Lépcső platformonként. A 95%-os sáv Wilson-féle (kis mintánál is használható); ha n = 0, a sáv és az arány NULL.
-- p_business_line: NULL / 'mind' = minden üzletág; egyébként a lead üzletága (és a kampány-besorolás szerinti költség).
-- A költség, kattintás és platform által jelentett lead csak a Google / Meta / TikTok soroknál van; a cost_per_booked a foglalt összesen darabszámra vonatkozik és
-- az azonosított leadekből számol (a platformon belüli nem azonosított leadek miatt a valós költség kisebb lehet); capture_ratio = azonosított személyek / a platform által jelentett lead.
create or replace function public.platform_funnel(p_from date, p_to date, p_business_line text default null, p_min_age_days integer default 10)
returns table (platform text, platform_label text, persons integer, handled integer, app_booked integer, reception_only integer, booked_total integer,
               booked_pct numeric, booked_lo numeric, booked_hi numeric, app_pct numeric, closed_not_booked integer, not_handled integer,
               past_appointments integer, billed integer, spend numeric, clicks bigint, platform_leads numeric, cost_per_booked numeric, capture_ratio numeric,
               crm_since date, sort_order integer)
language sql stable security definer set search_path = public as $$
  with params as (
    select greatest(coalesce(p_min_age_days, 10), 0) as age,
           (select min(crm_updated_at at time zone 'Europe/Budapest')::date from public.fact_lead where crm_updated_at is not null) as crm_since
  ), s as (
    select p.* from public.lead_platform p, params
    where public.is_member(auth.uid())
      and p.day between p_from and p_to
      and p.created_at < now() - make_interval(days => params.age)
      and (p_business_line is null or p_business_line in ('mind', 'besorolatlan') or p.business_line = p_business_line)
  ), first_lead as (
    select distinct on (pk) pk, platform from s order by pk, created_at asc, lead_id
  ), per as (
    select f.pk, f.platform,
           bool_or(s.outcome = 'foglalt') as app_booked,
           bool_or(s.crm_status_category = 'beirva') as crm_booked,
           bool_or(s.crm_status_category = 'lezart') as closed,
           bool_or(s.crm_status is not null) as handled,
           bool_or(s.outcome = 'foglalt' and s.booking_date < current_date) as past_appt,
           bool_or(s.outcome = 'foglalt' and s.booking_date < current_date and exists (
             select 1 from public.fact_dokirex_billing b where b.elojegyzes_id = s.dokirex_booking_id)) as billed
    from first_lead f join s on s.pk = f.pk group by f.pk, f.platform
  ), agg as (
    select platform,
           count(*)::int as persons,
           (count(*) filter (where handled))::int as handled,
           (count(*) filter (where app_booked))::int as app_booked,
           (count(*) filter (where crm_booked and not app_booked))::int as reception_only,
           (count(*) filter (where app_booked or crm_booked))::int as booked_total,
           (count(*) filter (where closed and not (app_booked or crm_booked)))::int as closed_not_booked,
           (count(*) filter (where not handled and not app_booked))::int as not_handled,
           (count(*) filter (where past_appt))::int as past_appointments,
           (count(*) filter (where billed))::int as billed
    from per group by platform
  ), ads as (
    select f.platform, sum(f.spend) as spend, sum(f.clicks) as clicks, sum(f.platform_leads) as platform_leads
    from public.fact_ad_performance_daily f
    left join public.campaign_class c on c.platform = f.platform and c.account_id = f.account_id and c.campaign_id = f.campaign_id, params
    where public.is_member(auth.uid()) and f.platform in ('google', 'meta', 'tiktok')
      and f.date between p_from and least(p_to, current_date - params.age)
      and (p_business_line is null or p_business_line in ('mind', 'besorolatlan') or c.business_line = p_business_line)
    group by f.platform
  ), keyed as (
    select k.platform, k.label, k.pos from (values
      ('google', 'Google', 10), ('meta', 'Meta', 20), ('tiktok', 'TikTok', 30), ('egyeb_fizetett', 'Egyéb fizetett', 40),
      ('organikus', 'Organikus', 50), ('direkt_ismeretlen', 'Direkt / ismeretlen', 60)) as k(platform, label, pos)
  ), rows as (
    select k.platform, k.label, k.pos,
           coalesce(a.persons, 0) as persons, coalesce(a.handled, 0) as handled, coalesce(a.app_booked, 0) as app_booked, coalesce(a.reception_only, 0) as reception_only,
           coalesce(a.booked_total, 0) as booked_total, coalesce(a.closed_not_booked, 0) as closed_not_booked, coalesce(a.not_handled, 0) as not_handled,
           coalesce(a.past_appointments, 0) as past_appointments, coalesce(a.billed, 0) as billed,
           d.spend, d.clicks, d.platform_leads
    from keyed k left join agg a on a.platform = k.platform left join ads d on d.platform = k.platform
    union all
    select 'osszes', 'Összesen', 99, coalesce(sum(a.persons), 0)::int, coalesce(sum(a.handled), 0)::int, coalesce(sum(a.app_booked), 0)::int, coalesce(sum(a.reception_only), 0)::int,
           coalesce(sum(a.booked_total), 0)::int, coalesce(sum(a.closed_not_booked), 0)::int, coalesce(sum(a.not_handled), 0)::int,
           coalesce(sum(a.past_appointments), 0)::int, coalesce(sum(a.billed), 0)::int,
           (select sum(spend) from ads), (select sum(clicks) from ads), (select sum(platform_leads) from ads)
    from agg a
  )
  select r.platform, r.label, r.persons, r.handled, r.app_booked, r.reception_only, r.booked_total,
         case when r.persons > 0 then round(100.0 * r.booked_total / r.persons, 1) end,
         case when r.persons > 0 then round((100 * (w.p + w.z2 / (2 * w.n) - w.z * sqrt(w.p * (1 - w.p) / w.n + w.z2 / (4 * w.n * w.n))) / (1 + w.z2 / w.n))::numeric, 1) end,
         case when r.persons > 0 then round((100 * (w.p + w.z2 / (2 * w.n) + w.z * sqrt(w.p * (1 - w.p) / w.n + w.z2 / (4 * w.n * w.n))) / (1 + w.z2 / w.n))::numeric, 1) end,
         case when r.persons > 0 then round(100.0 * r.app_booked / r.persons, 1) end,
         r.closed_not_booked, r.not_handled, r.past_appointments, r.billed,
         round(r.spend, 0), r.clicks, round(r.platform_leads, 0),
         case when r.spend is not null and r.booked_total > 0 then round(r.spend / r.booked_total, 0) end,
         case when r.platform_leads > 0 then round(r.persons::numeric / r.platform_leads, 2) end,
         (select crm_since from params), r.pos
  from rows r
  cross join lateral (select r.booked_total::float8 / nullif(r.persons, 0) as p, r.persons::float8 as n, 1.96::float8 as z, (1.96::float8 * 1.96::float8) as z2) w
  where public.is_member(auth.uid())
  order by r.pos
$$;
revoke execute on function public.platform_funnel(date, date, text, integer) from public, anon;
grant execute on function public.platform_funnel(date, date, text, integer) to authenticated, service_role;
