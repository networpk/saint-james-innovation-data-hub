import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const dir = new URL("../migrations/", import.meta.url);
const sql = (f) => fs.readFileSync(new URL(f, dir), "utf8");
const day = (i) => new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10); // 2026-10-01 + i

// A séma a 0034 utáni állapotig épül (ez a nézet mostani, éles definíciója), a 0047 előtt.
async function setup({ apply = true } = {}) {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated, service_role;
    insert into auth.users(email) values ('elemzo@x.hu'), ('tag@x.hu');`);
  await db.exec(sql("0001_core.sql"));
  await db.exec(sql("0002_kpi_targets.sql"));
  await db.exec(`create table campaign_class (platform text, account_id text, campaign_id text, campaign_name text,
    business_line text, category text, subcategory text, class_source text)`);
  await db.exec(`create table campaign_mapping_rule (id bigserial primary key, priority int not null, platform text, account_id text,
    name_pattern text, only_business_line text, business_line text, category text, subcategory text, note text,
    active boolean not null default true, updated_at timestamptz not null default now())`);
  for (const f of ["0004_analytics_v2.sql", "0005_creatives_insights.sql", "0007_fix_click_gap.sql", "0008_source_conversion.sql", "0009_campaign_join_ids.sql", "0027_roles.sql", "0034_campaign_name_match.sql"]) await db.exec(sql(f));
  const uid = async (e) => (await db.query("select id from auth.users where email=$1", [e])).rows[0].id;
  const elemzo = await uid("elemzo@x.hu"), tag = await uid("tag@x.hu");
  await db.query("delete from user_roles");
  await db.query("insert into user_roles(user_id, role) values ($1,'elemzo'), ($2,'megtekinto')", [elemzo, tag]);
  if (apply) await db.exec(sql("0047_campaign_funnel_range.sql"));
  return { db, elemzo, tag };
}
async function as(db, role, uid, fn) {
  await db.exec(`set role ${role}; select set_config('request.uid', '${uid ?? ""}', false)`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}
const cls = (db, p, a, id, name) =>
  db.query("insert into campaign_class values ($1,$2,$3,$4,'szemeszet','General','LASER','rule')", [p, a, id, name]);
const ad = (db, d, p, a, id, name, spend) =>
  db.query("insert into fact_ad_performance_daily(date,platform,account_id,campaign_id,campaign_name,spend,impressions,clicks) values ($1,$2,$3,$4,$5,$6,1000,100)", [d, p, a, id, name, spend]);
const web = (db, d, source, campaign, sessions) =>
  db.query("insert into fact_web_daily(date,account_id,source,medium,channel_group,campaign,sessions,engaged_sessions) values ($1,'312872101',$2,'cpc','Paid',$3,$4,1)", [d, source, campaign, sessions]);
const soft = (db, d, source, campaign, n) =>
  db.query("insert into fact_web_event_daily(date,account_id,event_name,source,medium,campaign,event_count) values ($1,'312872101','soft_conv_foglaljon',$2,'cpc',$3,$4)", [d, source, campaign, n]);

// Két kampány 8 napon át: az egyik azonosító szerint, a másik (átnevezett) név szerint kapja a webes forgalmat és a soft leadet.
async function seed(db) {
  await cls(db, "google", "G1", "C-ID", "Kampány Azonosító");
  await cls(db, "google", "G1", "C-NAME", "Kampány Név");
  for (let i = 0; i < 8; i++) {
    await ad(db, day(i), "google", "G1", "C-ID", "Kampány Azonosító", 100 + i);
    await ad(db, day(i), "google", "G1", "C-NAME", "Kampány Név", 50 + i);
    await web(db, day(i), "google", "C-ID", 10 + i);
    await web(db, day(i), "google", "Kampány Név", 20 + i);
    await soft(db, day(i), "google", "C-ID", 1 + i);
    await soft(db, day(i), "google", "Kampány Név", 2);
  }
}
const sortKey = (r) => `${r.date}|${r.platform}|${r.campaign_id}`;
const norm = (rows) => rows.map((r) => JSON.parse(JSON.stringify(r))).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

test("a campaign_funnel_range pontosan azt adja, mint a nézet a kért napokra (azonosító szerinti és név szerinti párosítás is)", async () => {
  const { db } = await setup();
  await seed(db);
  for (const [a, b] of [[0, 7], [2, 4], [5, 5], [3, 6]]) {
    const want = (await db.query("select * from mart_campaign_funnel_daily where date between $1 and $2", [day(a), day(b)])).rows;
    const got = (await db.query("select * from campaign_funnel_range($1::date, $2::date)", [day(a), day(b)])).rows;
    assert.ok(want.length > 0, `van adat ${a}..${b}`);
    assert.deepEqual(norm(got), norm(want), `${a}..${b}`);
  }
  // a nem kért napok nem szerepelnek
  const days = (await db.query("select distinct date::text d from campaign_funnel_range($1::date, $2::date)", [day(2), day(4)])).rows.map((r) => r.d).sort();
  assert.deepEqual(days, [day(2), day(3), day(4)]);
  // a költés nem duplázódik
  const sp = (await db.query("select sum(spend) s from campaign_funnel_range($1::date, $2::date)", [day(0), day(7)])).rows[0].s;
  const sv = (await db.query("select sum(spend) s from mart_campaign_funnel_daily")).rows[0].s;
  assert.equal(Number(sp), Number(sv));
});

test("üres időszakra nincs sor; a függvény a nézet oszlopait adja", async () => {
  const { db } = await setup();
  await seed(db);
  assert.equal((await db.query("select * from campaign_funnel_range('2025-01-01', '2025-01-31')")).rows.length, 0);
  const cols = (r) => r.fields.map((f) => f.name);
  const v = await db.query("select * from mart_campaign_funnel_daily limit 1");
  const f = await db.query("select * from campaign_funnel_range($1::date, $2::date) limit 1", [day(0), day(7)]);
  assert.deepEqual(cols(f), cols(v));
});

test("jogosultság és RLS: tag és elemző hívhatja és a nézettel azonos sorokat kapja; anon nem; a nézet security_invoker marad", async () => {
  const { db, elemzo, tag } = await setup();
  await seed(db);
  for (const uid of [elemzo, tag]) {
    const n = await as(db, "authenticated", uid, async () => Number((await db.query("select count(*) n from campaign_funnel_range($1::date, $2::date)", [day(0), day(7)])).rows[0].n));
    const m = await as(db, "authenticated", uid, async () => Number((await db.query("select count(*) n from mart_campaign_funnel_daily")).rows[0].n));
    assert.equal(n, m);
  }
  await assert.rejects(as(db, "anon", null, () => db.query("select * from campaign_funnel_range($1::date, $2::date)", [day(0), day(7)])));
  assert.match(String((await db.query("select reloptions from pg_class where relname='mart_campaign_funnel_daily'")).rows[0].reloptions), /security_invoker=(on|true)/);
});

test("a migráció újrafuttatható; az index létrejön; a stale-jelző a nézet későbbi változtatását jelzi, újragenerálás után nem", async () => {
  const { db } = await setup();
  await seed(db);
  await db.exec(sql("0047_campaign_funnel_range.sql"));
  assert.equal((await db.query("select campaign_funnel_range_stale() s")).rows[0].s, false);
  assert.equal(Number((await db.query("select count(*) n from pg_indexes where indexname='idx_fadp_campaign_class'")).rows[0].n), 1);
  // a nézet szövege megváltozik (ugyanaz a tartalom, más szöveg): a jelző jelez
  const def = (await db.query("select pg_get_viewdef('mart_campaign_funnel_daily'::regclass, true) d")).rows[0].d.replace(/;\s*$/, "");
  await db.exec(`create or replace view mart_campaign_funnel_daily as select * from (${def}) t`);
  assert.equal((await db.query("select campaign_funnel_range_stale() s")).rows[0].s, true);
  await db.exec(sql("0047_campaign_funnel_range.sql"));
  assert.equal((await db.query("select campaign_funnel_range_stale() s")).rows[0].s, false);
  // és még mindig ugyanazt adja, mint a nézet
  const want = (await db.query("select * from mart_campaign_funnel_daily where date between $1 and $2", [day(1), day(5)])).rows;
  const got = (await db.query("select * from campaign_funnel_range($1::date, $2::date)", [day(1), day(5)])).rows;
  assert.deepEqual(norm(got), norm(want));
});

test("ha a nézet szövegéből hiányzik egy horgony, a migráció hibával megáll és nem hagy félig jó függvényt", async () => {
  const { db } = await setup({ apply: false });
  // egy olyan nézet, amelyben nincs 'fact_ad_performance_daily f GROUP BY ...' szakasz
  await db.exec("drop view mart_campaign_funnel_daily cascade");
  await db.exec(`create view mart_campaign_funnel_daily as
    select date, platform, account_id, campaign_id, campaign_name, business_line, category, subcategory,
           spend, impressions, clicks, platform_leads, 0::numeric as sessions, 0::numeric as users,
           0::numeric as engaged_sessions, 0::numeric as engagement_seconds, 0::numeric as soft_leads, 0::numeric as ga_hard_leads
    from (select f.date, f.platform, f.account_id, f.campaign_id, f.campaign_name, null::text as business_line, null::text as category, null::text as subcategory,
                 f.spend, f.impressions, f.clicks, f.platform_leads from fact_ad_performance_daily f) x`);
  await assert.rejects(db.exec(sql("0047_campaign_funnel_range.sql")), /anchor not found/);
  assert.equal(Number((await db.query("select count(*) n from pg_proc where proname='campaign_funnel_range'")).rows[0].n), 0);
});
