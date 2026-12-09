import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

// 0050: a refresh_alerts() csak a bekapcsolt szabályok észrevételeit számolja ki; a kimenete azonos marad.
const dir = new URL("../migrations/", import.meta.url);
const sql = (f) => fs.readFileSync(new URL(f, dir), "utf8");
const ASOF = "2026-09-30";
const NOW = "2026-09-30T12:00:00Z";
const BASE = ["0008_source_conversion.sql", "0009_campaign_join_ids.sql", "0010_search_and_events.sql", "0011_keyword_verdict.sql", "0012_seo.sql", "0013_alerts.sql", "0014_lead_journey.sql", "0015_activecampaign.sql", "0016_performance.sql", "0017_ac_emails_flow.sql", "0018_datalayer_events.sql", "0019_google_campaign_id.sql", "0020_cron_alerts.sql", "0021_selfcheck_tuning.sql", "0022_silent_failures.sql", "0023_lead_outcomes.sql", "0024_booking_definition.sql", "0025_organic_social.sql", "0026_quiz_lead_alert.sql"];

async function setup(withFix) {
  const db = new PGlite();
  await db.exec("create role anon nologin; create role authenticated nologin; create role service_role nologin;");
  await db.exec("grant usage on schema public to anon, authenticated, service_role");
  await db.exec("alter default privileges in schema public grant all on tables to anon, authenticated, service_role");
  await db.exec(sql("0001_core.sql"));
  await db.exec(sql("0002_kpi_targets.sql"));
  await db.exec(`create table campaign_class (platform text, account_id text, campaign_id text, campaign_name text,
    business_line text, category text, subcategory text, class_source text)`);
  await db.exec(sql("0004_analytics_v2.sql"));
  await db.exec(sql("0005_creatives_insights.sql"));
  await db.exec(sql("0007_fix_click_gap.sql"));
  for (const f of BASE) await db.exec(sql(f));
  if (withFix) await db.exec(sql("0050_alerts_refresh_skip_disabled.sql"));
  // adat: egy bekapcsolt szabály (waste_keyword), egy kikapcsolt (search_term_opportunity), és egy adatminőségi riasztás
  await db.query(`insert into fact_keyword_daily(date,account_id,campaign_id,keyword_text,clicks,impressions,spend,conversions)
    values ($1,'g1','c1','olcsó implant',40,400,8000,0)`, [ASOF]);
  await db.query(`insert into fact_search_term_daily(date,account_id,campaign_id,search_term,clicks,impressions,spend,conversions)
    values ($1,'g1','c1','implantátum ár',10,100,3000,2)`, [ASOF]);
  await db.query(`insert into ingestion_run(job,started_at,finished_at,status) values ('ads','2026-09-28T06:00:00Z','2026-09-28T06:05:00Z','ok')`);
  return db;
}
const snapshot = async (db) =>
  (await db.query("select fingerprint, insight_key, severity, title, status from alert order by fingerprint")).rows;
const STUB = `create or replace function signal_correlations_best(p_from date, p_to date, p_max_lag int default 14, p_detrend boolean default true,
  p_min_n int default 14, p_min_abs_t numeric default 2.5, p_signals_a text[] default null, p_signals_b text[] default null)
  returns table (signal_a text, signal_b text, lag_days int, r numeric, n int, t_stat numeric, r_lag0 numeric)
  language plpgsql stable as $$ begin raise exception 'boom_halo'; end $$`;

test("0050: a refresh_alerts() kimenete azonos a régivel (bekapcsolt és kikapcsolt szabályokkal is)", async () => {
  const oldDb = await setup(false);
  const newDb = await setup(true);
  const a = (await oldDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW])).rows[0];
  const b = (await newDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW])).rows[0];
  assert.deepEqual(b, a);
  const sa = await snapshot(oldDb);
  assert.deepEqual(await snapshot(newDb), sa);
  const keys = sa.map((r) => r.insight_key);
  assert.ok(keys.includes("waste_keyword"), `a bekapcsolt szabály riasztása hiányzik: ${keys}`);
  assert.ok(keys.includes("ingestion_stale"), `az adatminőségi riasztás hiányzik: ${keys}`);
  assert.ok(!keys.includes("search_term_opportunity"), "a kikapcsolt szabály nem adhat riasztást");

  // bekapcsolás után mindkettő ugyanazt adja (a kapu a bekapcsolt szabályt átengedi)
  for (const db of [oldDb, newDb]) await db.query("update alert_rule set enabled = true where insight_key = 'search_term_opportunity'");
  const a2 = (await oldDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW])).rows[0];
  const b2 = (await newDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW])).rows[0];
  assert.deepEqual(b2, a2);
  assert.deepEqual(await snapshot(newDb), await snapshot(oldDb));
  assert.ok((await snapshot(newDb)).some((r) => r.insight_key === "search_term_opportunity"));

  // hiányzó szabálysor: a régi join eldobta, az új kapu sem számolja
  for (const db of [oldDb, newDb]) await db.query("delete from alert_rule where insight_key = 'waste_keyword'");
  for (const db of [oldDb, newDb]) await db.query("select refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, "2026-10-01T12:00:00Z"]);
  assert.deepEqual(await snapshot(newDb), await snapshot(oldDb));
});

test("0050: a kikapcsolt szabály blokkja tényleg nem fut le a frissítésben, a bekapcsolté igen", async () => {
  const oldDb = await setup(false);
  const newDb = await setup(true);
  for (const db of [oldDb, newDb]) await db.exec(STUB);
  // régi: a (kikapcsolt) halo_effect blokk is lefut, ezért elszáll
  await assert.rejects(() => oldDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW]), /boom_halo/);
  // új: a kikapcsolt blokk ki sem értékelődik
  const r = (await newDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW])).rows[0];
  assert.ok(Number(r.created) >= 2, JSON.stringify(r));
  // bekapcsolva a blokk újra lefut
  await newDb.query("update alert_rule set enabled = true where insight_key = 'halo_effect'");
  await assert.rejects(() => newDb.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW]), /boom_halo/);
});

test("0050: az insights() közvetlen hívása (Észrevételek oldal) változatlanul mind a 13 blokkot számolja", async () => {
  const oldDb = await setup(false);
  const newDb = await setup(true);
  const keysOf = async (db) => (await db.query("select distinct insight_key from insights($1::date, 14) order by 1", [ASOF])).rows.map((r) => r.insight_key);
  const ok = await keysOf(oldDb);
  assert.deepEqual(await keysOf(newDb), ok);
  assert.ok(ok.includes("search_term_opportunity"), "a kikapcsolt szabály észrevétele közvetlenül továbbra is látszik");
  // a refresh_alerts() után ugyanabban a tranzakcióban a kapu visszaáll
  await newDb.transaction(async (tx) => {
    await tx.query("select * from refresh_alerts($1::date, 14, $2::timestamptz)", [ASOF, NOW]);
    const g = (await tx.query("select current_setting('app.alerts_enabled_only', true) as v")).rows[0].v;
    assert.ok(g === "" || g === null, `a beállítás nem állt vissza: ${g}`);
    const n = (await tx.query("select count(*)::int n from insights($1::date, 14) where insight_key = 'search_term_opportunity'", [ASOF])).rows[0].n;
    assert.equal(n, 1);
  });
});

test("0050: az alert_rule_wanted() jogosultsága: anon nem hívhatja, authenticated és service_role igen", async () => {
  const db = await setup(true);
  await db.exec("set role anon");
  await assert.rejects(() => db.query("select alert_rule_wanted('halo_effect')"), /permission denied/);
  await db.exec("reset role");
  for (const role of ["authenticated", "service_role"]) {
    await db.exec(`set role ${role}`);
    assert.equal((await db.query("select alert_rule_wanted('halo_effect') as v")).rows[0].v, true); // a kapu alapból nyitva
    await db.exec("reset role");
  }
});
