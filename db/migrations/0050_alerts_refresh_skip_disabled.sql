-- Riasztás-frissítés gyorsítása (0050, tervezet, jóváhagyásra).
-- Probléma: a refresh_alerts() óránként az insights() mind a 13 blokkját kiszámolja, majd a kikapcsolt szabályok sorait
-- (alert_rule.enabled = false) a join eldobja. A kikapcsolt szabályok közt van a leglassabb is (halo_effect, ~2,9 s), ezért
-- hideg gyorsítótárral a frissítés ~8,3 s, ami az API-szerepek 8 s-os időkorlátját átlépi ("statement timeout").
-- Javítás: a blokkok csak akkor futnak, ha a szabályuk be van kapcsolva, de CSAK a refresh_alerts() tranzakciójában
-- (tranzakció-helyi beállítás: app.alerts_enabled_only = 'on'). Az insights() közvetlen hívása (Észrevételek oldal)
-- változatlanul mind a 13 blokkot adja. A refresh_alerts() kimenete azonos marad: a kikapcsolt szabály sorait eddig is eldobta.
-- Nem érinti: a mérést, a konverziós számokat, a táblákat, az adatot. Csak két függvény törzse és egy új segédfüggvény.
-- Visszaállítás: a 0013 (refresh_alerts) és a 0016 (insights) függvénytörzsének újrafuttatásával; az új segédfüggvény ártalmatlan.

create or replace function alert_rule_wanted(p_key text) returns boolean language sql stable as $$
  select case when coalesce(current_setting('app.alerts_enabled_only', true), '') = 'on'
              then exists (select 1 from alert_rule where insight_key = p_key and enabled)
              else true end
$$;
revoke all on function alert_rule_wanted(text) from public, anon;
grant execute on function alert_rule_wanted(text) to authenticated, service_role;

create or replace function insights(p_asof date default (current_date - 1), p_window int default 14)
returns table (
  insight_key text, severity text, scope_type text, scope_id text, scope_label text,
  title text, detail text, evidence jsonb, recommendation text, impact numeric
) language plpgsql stable as $$
declare
  cur_from date := p_asof - p_window + 1;
  prev_from date := p_asof - 2 * p_window + 1;
  prev_to date := p_asof - p_window;
begin
  -- 1) Elköltött pénz konverzió nélkül (kulcsszó)
  if alert_rule_wanted('waste_keyword') then
  return query
  select 'waste_keyword', 'warning', 'keyword', k.account_id || '|' || k.campaign_id || '|' || k.keyword_text, k.keyword_text,
         format('„%s”: %s Ft költés, 0 konverzió', k.keyword_text, to_char(round(k.sp), 'FM999 999 999')),
         format('%s napon %s kattintás és %s megjelenés, konverzió nélkül.', p_window, k.cl, k.im),
         jsonb_build_object('spend', k.sp, 'clicks', k.cl, 'impressions', k.im, 'campaign_id', k.campaign_id),
         'Nézd át a találatot: negatív kulcsszó, licitcsökkentés vagy szüneteltetés. Ellenőrizd a konverzió-mérést is, mielőtt döntesz.',
         k.sp
  from (select account_id, campaign_id, keyword_text, sum(spend) as sp, sum(clicks) as cl, sum(impressions) as im, sum(conversions) as cv
        from fact_keyword_daily where date between cur_from and p_asof group by 1,2,3) k
  where k.sp >= thr('waste_min_spend') and k.cv = 0;
  end if;

  -- 2) Költségkeret-korlátos, hatékony Google-kampány
  if alert_rule_wanted('budget_limited') then
  return query
  with g as (
    select s.account_id, s.campaign_id, avg(s.budget_lost_share) as bl, avg(s.search_impression_share) as sis
    from fact_google_share_daily s where s.date between cur_from and p_asof group by 1,2
  ), p as (
    select f.account_id, f.campaign_id, sum(f.spend) as sp, sum(f.platform_leads) as cv
    from fact_ad_performance_daily f where f.platform = 'google' and f.date between cur_from and p_asof group by 1,2
  ), acc as (
    select account_id, sum(spend) / nullif(sum(platform_leads), 0) as cpa
    from fact_ad_performance_daily where platform = 'google' and date between cur_from and p_asof group by 1
  )
  select 'budget_limited', 'opportunity', 'campaign', 'google|' || g.account_id || '|' || g.campaign_id, c.campaign_name,
         format('„%s”: a költségkeret miatt elveszti a megjelenések %s%%-át', c.campaign_name, round(g.bl * 100)),
         format('Költség/konverzió: %s Ft, a fiók átlaga: %s Ft.', round(p.sp / nullif(p.cv, 0)), round(acc.cpa)),
         jsonb_build_object('budget_lost_share', round(g.bl, 4), 'impression_share', round(g.sis, 4), 'spend', p.sp, 'conversions', p.cv),
         'A kampány az átlagnál olcsóbban szerez konverziót, de a keret korlátozza: érdemes emelni a napi költségkeretet (lépcsőzve, figyelve a költség/konverziót).',
         p.sp * g.bl
  from g join p using (account_id, campaign_id) join acc using (account_id)
  left join campaign_class c on c.platform = 'google' and c.account_id = g.account_id and c.campaign_id = g.campaign_id
  where g.bl >= thr('budget_lost_min') and p.cv > 0 and p.sp / p.cv <= acc.cpa;
  end if;

  -- 3) Rangsor-korlátos Google-kampány (gyenge hirdetés / licit / minőség)
  if alert_rule_wanted('rank_limited') then
  return query
  select 'rank_limited', 'warning', 'campaign', 'google|' || s.account_id || '|' || s.campaign_id, c.campaign_name,
         format('„%s”: a rangsor miatt elveszti a megjelenések %s%%-át', c.campaign_name, round(avg(s.rank_lost_share) * 100)),
         format('Megjelenési részesedés átlag: %s%%.', round(avg(s.search_impression_share) * 100)),
         jsonb_build_object('rank_lost_share', round(avg(s.rank_lost_share), 4), 'impression_share', round(avg(s.search_impression_share), 4)),
         'Hirdetésszövegek, céloldal-relevancia, minőségi mutató és licit áttekintése.',
         0::numeric
  from fact_google_share_daily s
  left join campaign_class c on c.platform = 'google' and c.account_id = s.account_id and c.campaign_id = s.campaign_id
  where s.date between cur_from and p_asof
  group by s.account_id, s.campaign_id, c.campaign_name
  having avg(s.rank_lost_share) >= thr('rank_lost_min');
  end if;

  -- 4) CPC-ugrás az előző ablakhoz képest
  if alert_rule_wanted('cpc_spike') then
  return query
  with w as (
    select f.platform, f.account_id, f.campaign_id,
           sum(f.spend) filter (where f.date >= cur_from) as sp_c, sum(f.clicks) filter (where f.date >= cur_from) as cl_c,
           sum(f.spend) filter (where f.date between prev_from and prev_to) as sp_p, sum(f.clicks) filter (where f.date between prev_from and prev_to) as cl_p
    from fact_ad_performance_daily f where f.date between prev_from and p_asof group by 1,2,3
  )
  select 'cpc_spike', 'warning', 'campaign', w.platform || '|' || w.account_id || '|' || w.campaign_id, c.campaign_name,
         format('„%s”: a CPC %s%%-kal nőtt', c.campaign_name, round((w.sp_c / w.cl_c) / (w.sp_p / w.cl_p) * 100 - 100)),
         format('CPC: %s Ft az előző %s Ft volt (%s napos ablakok).', round(w.sp_c / w.cl_c), round(w.sp_p / w.cl_p), p_window),
         jsonb_build_object('cpc_cur', round(w.sp_c / w.cl_c, 2), 'cpc_prev', round(w.sp_p / w.cl_p, 2), 'spend_cur', w.sp_c),
         'Nézd meg, történt-e licit-, célzás- vagy kreatívváltás, illetve nőtt-e a verseny (megjelenési részesedés, árverési adatok).',
         w.sp_c - w.cl_c * (w.sp_p / w.cl_p)
  from w left join campaign_class c on c.platform = w.platform and c.account_id = w.account_id and c.campaign_id = w.campaign_id
  where w.sp_c >= thr('cpc_min_spend') and w.cl_c > 0 and w.cl_p > 0
    and (w.sp_c / w.cl_c) / (w.sp_p / w.cl_p) - 1 >= thr('cpc_spike_pct');
  end if;

  -- 5) Kreatív-fáradás
  if alert_rule_wanted('creative_fatigue') then
  return query
  select 'creative_fatigue', 'warning', 'ad', f.platform || '|' || f.ad_id, f.ad_name,
         format('„%s”: fáradó kreatív (CTR %s%%, gyakoriság +%s%%)', f.ad_name, round(f.ctr_change * 100), round(f.freq_change * 100)),
         format('A CTR %s%%-ról %s%%-ra esett, a gyakoriság %s-ról %s-ra nőtt.', round(f.ctr_prev * 100, 2), round(f.ctr_cur * 100, 2), f.freq_prev, f.freq_cur),
         jsonb_build_object('ctr_prev', f.ctr_prev, 'ctr_cur', f.ctr_cur, 'freq_prev', f.freq_prev, 'freq_cur', f.freq_cur, 'campaign', f.campaign_name),
         'Cserélj vagy frissíts kreatívot, bővítsd a közönséget, vagy csökkentsd a költést ezen a hirdetésen.',
         f.spend_cur
  from creative_fatigue(p_asof, greatest(p_window / 2, 3)) f
  where f.ctr_change <= -thr('fatigue_ctr_drop') and f.freq_change >= thr('fatigue_freq_rise');
  end if;

  -- 6) Gyenge kreatív a saját kampányához képest
  if alert_rule_wanted('creative_loser') then
  return query
  with a as (
    select m.platform, m.account_id, m.campaign_id, m.ad_id, max(m.ad_name) as ad_name, max(m.campaign_name) as campaign_name,
           sum(m.spend) as sp, sum(m.impressions) as im, sum(m.clicks) as cl
    from mart_creative_daily m where m.date between cur_from and p_asof group by 1,2,3,4
  ), cg as (select platform, account_id, campaign_id, sum(cl)::numeric / nullif(sum(im),0) as ctr, count(*) as n from a group by 1,2,3)
  select 'creative_loser', 'info', 'ad', a.platform || '|' || a.ad_id, a.ad_name,
         format('„%s”: a kampány átlagának %s%%-át hozza CTR-ben', a.ad_name, round((a.cl::numeric / a.im) / cg.ctr * 100)),
         format('CTR %s%% a kampány %s%%-ához képest, %s Ft költéssel.', round(a.cl::numeric / a.im * 100, 2), round(cg.ctr * 100, 2), round(a.sp)),
         jsonb_build_object('ctr', round(a.cl::numeric / a.im, 5), 'campaign_ctr', round(cg.ctr, 5), 'spend', a.sp, 'campaign', a.campaign_name),
         'Fontold meg a szüneteltetést, vagy tedd át a költést a jobban teljesítő kreatívokra ugyanebben a kampányban.',
         a.sp
  from a join cg using (platform, account_id, campaign_id)
  where cg.n >= 2 and a.im >= thr('creative_min_impr') and a.sp >= thr('creative_min_spend')
    and (a.cl::numeric / a.im) < cg.ctr * thr('creative_loser_ratio');
  end if;

  -- 7) Kattintás -> látogató veszteség kampányonként
  if alert_rule_wanted('click_session_gap') then
  return query
  select 'click_session_gap', 'warning', 'campaign', f.platform || '|' || f.account_id || '|' || f.campaign_id, max(f.campaign_name),
         format('„%s”: a kattintások csak %s%%-ából lett mért látogatás', max(f.campaign_name), round(sum(f.sessions) / nullif(sum(f.clicks), 0) * 100)),
         format('%s kattintás, %s mért látogatás (GA4).', sum(f.clicks), sum(f.sessions)),
         jsonb_build_object('clicks', sum(f.clicks), 'sessions', sum(f.sessions)),
         case when sum(f.sessions) = 0
              then 'Nincs GA4 forgalom ehhez a kampányhoz: ellenőrizd a UTM-paramétereket / a kampánynév egyezését.'
              else 'Vizsgáld a céloldal betöltési sebességét, a követőkód működését és a rossz (véletlen) kattintásokat.' end,
         sum(f.clicks) - sum(f.sessions)
  from mart_campaign_funnel_daily f
  where f.date between cur_from and p_asof
  group by f.platform, f.account_id, f.campaign_id
  having sum(f.clicks) >= thr('click_session_min_clicks') and sum(f.sessions) / nullif(sum(f.clicks), 0) < thr('click_session_ratio')
     -- csak akkor jelzünk, ha az ablakban van betöltött GA4-forgalom (különben nem a követés hibás, hanem hiányzik az adat)
     and exists (select 1 from fact_web_daily w where w.date between cur_from and p_asof);
  end if;

  -- 8) Követés-kiesés: van költés, de nincs mért látogató (a teljes tegnapi és tegnapelőtti napra)
  if alert_rule_wanted('tracking_outage') then
  return query
  select 'tracking_outage', 'critical', 'day', d.dt::text, d.dt::text,
         format('%s: van hirdetési költés (%s Ft), de a GA4 nem mért látogatót', d.dt, round(d.sp)),
         'A weboldal-követés kiesett vagy késik.',
         jsonb_build_object('spend', d.sp, 'sessions', d.ss),
         'Ellenőrizd a GA4 / GTM működését és a Windsor-betöltést. A költés folyik, miközben a mérés vak.',
         d.sp
  from (
    select g.dt, coalesce(a.sp, 0) as sp, coalesce(w.ss, 0) as ss
    from generate_series(p_asof - 1, p_asof, interval '1 day') g(dt)
    left join (select date, sum(spend) as sp from fact_ad_performance_daily group by 1) a on a.date = g.dt::date
    left join (select date, sum(sessions) as ss from fact_web_daily group by 1) w on w.date = g.dt::date
  ) d
  where d.sp > 0 and d.ss = 0 and exists (select 1 from fact_web_daily);
  end if;

  -- 9) Költés-anomália az azonos hétköznapok átlagához képest (platformonként)
  if alert_rule_wanted('spend_anomaly') then
  return query
  with d as (
    select platform, date, sum(spend) as sp from fact_ad_performance_daily group by 1,2
  ), base as (
    select x.platform, avg(y.sp) as avg_sp, count(y.sp) as n
    from (select platform from d group by 1) x
    left join d y on y.platform = x.platform and y.date in (p_asof - 7, p_asof - 14, p_asof - 21, p_asof - 28)
    group by 1
  )
  select 'spend_anomaly', case when t.sp / b.avg_sp >= thr('anomaly_ratio_hi') then 'warning' else 'critical' end,
         'platform', t.platform, t.platform,
         format('%s: a napi költés az azonos napok átlagának %s%%-a', t.platform, round(t.sp / b.avg_sp * 100)),
         format('%s Ft a szokásos ~%s Ft helyett (%s).', round(t.sp), round(b.avg_sp), p_asof),
         jsonb_build_object('spend', t.sp, 'baseline', round(b.avg_sp, 2)),
         'Nézd meg a költségkeret-, licit- és státuszváltozásokat (leállt vagy elszabadult kampány?).',
         abs(t.sp - b.avg_sp)
  from d t join base b on b.platform = t.platform
  where t.date = p_asof and b.n >= 3 and b.avg_sp > 0
    and (t.sp / b.avg_sp >= thr('anomaly_ratio_hi') or t.sp / b.avg_sp <= thr('anomaly_ratio_lo'));
  end if;

  -- 10) Foglalási lépés-szivárgás
  if alert_rule_wanted('booking_step_leak') then
  return query
  with s as (
    select bs.ord, bs.step, bs.label, sum(m.leads_reached) as reached
    from mart_booking_step_daily m join booking_step bs on bs.step = m.step
    where m.day between cur_from and p_asof and bs.ord <= 6 group by 1,2,3
  ), n as (
    select s.*, lead(s.reached) over (order by ord) as next_reached from s
  )
  select 'booking_step_leak', 'warning', 'booking_step', n.step, n.label,
         format('A foglalásban a „%s” lépésnél esik ki a legtöbb: %s%%', n.label, round((1 - n.next_reached / n.reached) * 100)),
         format('%s elérte a lépést, %s jutott tovább.', n.reached, n.next_reached),
         jsonb_build_object('reached', n.reached, 'next', n.next_reached),
         'Nézd át ezt a képernyőt (mezők száma, hibaüzenetek, telefon / mobil használhatóság), és mérd az átfutási időt.',
         n.reached - n.next_reached
  from n
  where n.next_reached is not null and n.reached >= thr('step_leak_min_leads')
    and 1 - n.next_reached / n.reached >= thr('step_leak_drop');
  end if;

  -- 11) Új kulcsszó-lehetőség: konvertáló keresési kifejezés, ami nem kulcsszó
  if alert_rule_wanted('search_term_opportunity') then
  return query
  select 'search_term_opportunity', 'opportunity', 'search_term', t.account_id || '|' || t.search_term, t.search_term,
         format('„%s”: %s konverziót hozott, de nincs saját kulcsszava', t.search_term, round(t.cv, 1)),
         format('%s kattintás, %s Ft költés.', t.cl, round(t.sp)),
         jsonb_build_object('conversions', t.cv, 'clicks', t.cl, 'spend', t.sp),
         'Vedd fel pontos / kifejezés egyezésű kulcsszóként, hogy kontrollálni tudd a licitet és a hirdetésszöveget.',
         t.cv
  from (select account_id, search_term, sum(conversions) as cv, sum(clicks) as cl, sum(spend) as sp
        from fact_search_term_daily where date between cur_from and p_asof group by 1,2) t
  where t.cv >= thr('opp_min_conv') and t.cl >= thr('opp_min_clicks')
    and not exists (select 1 from fact_keyword_daily k where sj_norm(k.keyword_text) = sj_norm(t.search_term));
  end if;

  -- 12) Költségkeret-változás (kampány-beállítások pillanatképéből)
  if alert_rule_wanted('budget_change') then
  return query
  with b as (
    select platform, account_id, campaign_id,
           (array_agg(campaign_daily_budget order by date asc))[1] as b0,
           (array_agg(campaign_daily_budget order by date desc))[1] as b1
    from fact_campaign_setting_daily
    where date between cur_from and p_asof and campaign_daily_budget is not null group by 1,2,3
  )
  select 'budget_change', 'info', 'campaign', b.platform || '|' || b.account_id || '|' || b.campaign_id, c.campaign_name,
         format('„%s”: a napi költségkeret %s%%-kal változott', c.campaign_name, round((b.b1 / b.b0 - 1) * 100)),
         format('%s -> %s (napi).', round(b.b0), round(b.b1)),
         jsonb_build_object('from', b.b0, 'to', b.b1),
         'Ellenőrizd, hogy szándékos volt-e, és figyeld a következő napok teljesítményét (Meta: tanulási fázis).',
         abs(b.b1 - b.b0)
  from b left join campaign_class c on c.platform = b.platform and c.account_id = b.account_id and c.campaign_id = b.campaign_id
  where b.b0 > 0 and abs(b.b1 / b.b0 - 1) >= thr('budget_change_pct');
  end if;

  -- 13) Hatás-összefüggés: a Meta/TikTok-költés és a Google brand-keresés késleltetett együttmozgása
  if alert_rule_wanted('halo_effect') then
  return query
  select 'halo_effect', 'info', 'signal_pair', c.signal_a || '>' || c.signal_b, c.signal_a || ' → ' || c.signal_b,
         format('%s és %s együtt mozog (késleltetés: %s nap, r = %s)', c.signal_a, c.signal_b, c.lag_days, c.r),
         format('Hétköznap-hatás nélkül, %s napon át, t = %s. Jelzésértékű összefüggés, nem bizonyíték az ok-okozatra.', c.n, c.t_stat),
         jsonb_build_object('lag_days', c.lag_days, 'r', c.r, 'n', c.n, 't', c.t_stat, 'r_lag0', c.r_lag0),
         'Ha a kapcsolat tartósan fennáll, a Meta/TikTok támogatja a brand-keresést: a két csatornát együtt érdemes tervezni és értékelni.',
         abs(c.r)
  from signal_correlations_best(p_asof - 59, p_asof, 10, true, 28, 3.0,
         array['spend_meta','spend_tiktok','impressions_meta','impressions_tiktok','clicks_meta','clicks_tiktok'],
         array['google_brand_impressions','google_brand_clicks']) c
  where c.signal_a in ('spend_meta','spend_tiktok','impressions_meta','impressions_tiktok','clicks_meta','clicks_tiktok')
    and c.signal_b in ('google_brand_impressions','google_brand_clicks') and c.r > 0.4
  order by c.r desc limit 3;
  end if;
end $$;

create or replace function refresh_alerts(p_asof date default (current_date - 1), p_window int default 14, p_now timestamptz default now())
returns table (created int, updated int, reopened int, auto_resolved int)
language plpgsql as $$
declare
  n_new int := 0; n_upd int := 0; n_reopen int := 0; n_res int := 0;
  r record; ex alert%rowtype; fp text; sev_rank int; old_rank int;
begin
  -- csak a bekapcsolt szabályok észrevételeit számoljuk ki (a kikapcsoltakat a lenti join úgyis eldobta)
  perform set_config('app.alerts_enabled_only', 'on', true);
  create temp table if not exists _cur (fingerprint text primary key) on commit drop;
  truncate _cur;

  for r in
    select * from (
      select i.insight_key, i.severity, i.scope_type, i.scope_id, i.scope_label, i.title, i.detail, i.evidence, i.recommendation, i.impact
      from insights(p_asof, p_window) i
      union all
      select d.insight_key, d.severity, d.scope_type, d.scope_id, d.scope_label, d.title, d.detail, d.evidence, d.recommendation, d.impact
      from data_quality_alerts(p_now) d
    ) s
    join alert_rule ar on ar.insight_key = s.insight_key and ar.enabled
  loop
    fp := r.insight_key || '|' || coalesce(r.scope_type, '') || '|' || coalesce(r.scope_id, '');
    insert into _cur values (fp) on conflict do nothing;
    select * into ex from alert where fingerprint = fp;
    sev_rank := case r.severity when 'critical' then 3 when 'warning' then 2 when 'opportunity' then 1 else 0 end;

    if not found then
      insert into alert (fingerprint, insight_key, severity, scope_type, scope_id, scope_label, title, detail, recommendation, evidence, impact, first_seen_at, last_seen_at)
      values (fp, r.insight_key, r.severity, r.scope_type, r.scope_id, r.scope_label, r.title, r.detail, r.recommendation, coalesce(r.evidence, '{}'::jsonb), r.impact, p_now, p_now);
      n_new := n_new + 1;
    else
      old_rank := case ex.severity when 'critical' then 3 when 'warning' then 2 when 'opportunity' then 1 else 0 end;
      if ex.status = 'resolved' then
        -- megoldott riasztás csak a várakozási idő után tér vissza
        if ex.resolved_at is null or p_now >= ex.resolved_at + make_interval(days => (select cooldown_days from alert_rule where insight_key = ex.insight_key)) then
          update alert set status = 'open', resolved_at = null, auto_resolved = false, seen_at = null, snoozed_until = null,
                 notified_at = null, notified_severity = null, occurrences = occurrences + 1, last_seen_at = p_now,
                 severity = r.severity, title = r.title, detail = r.detail, recommendation = r.recommendation, evidence = coalesce(r.evidence, '{}'::jsonb), impact = r.impact
           where id = ex.id;
          n_reopen := n_reopen + 1;
        end if;
      elsif ex.status = 'snoozed' and (p_now >= ex.snoozed_until or sev_rank > old_rank) then
        update alert set status = 'open', snoozed_until = null, seen_at = null, notified_at = null, notified_severity = null,
               occurrences = occurrences + 1, last_seen_at = p_now, severity = r.severity, title = r.title, detail = r.detail,
               recommendation = r.recommendation, evidence = coalesce(r.evidence, '{}'::jsonb), impact = r.impact
         where id = ex.id;
        n_reopen := n_reopen + 1;
      elsif ex.status = 'seen' and sev_rank > old_rank then
        update alert set status = 'open', seen_at = null, notified_at = null, notified_severity = null, occurrences = occurrences + 1,
               last_seen_at = p_now, severity = r.severity, title = r.title, detail = r.detail, recommendation = r.recommendation,
               evidence = coalesce(r.evidence, '{}'::jsonb), impact = r.impact
         where id = ex.id;
        n_reopen := n_reopen + 1;
      else
        update alert set last_seen_at = p_now, title = r.title, detail = r.detail, recommendation = r.recommendation,
               evidence = coalesce(r.evidence, '{}'::jsonb), impact = r.impact,
               severity = case when sev_rank > old_rank then r.severity else alert.severity end
         where id = ex.id;
        n_upd := n_upd + 1;
      end if;
    end if;
  end loop;

  -- a már nem fennálló nyitott vagy látott riasztás magától megoldódik
  update alert a set status = 'resolved', resolved_at = p_now, auto_resolved = true
   where a.status in ('open', 'seen') and not exists (select 1 from _cur c where c.fingerprint = a.fingerprint);
  get diagnostics n_res = row_count;

  perform set_config('app.alerts_enabled_only', '', true);
  return query select n_new, n_upd, n_reopen, n_res;
end $$;
