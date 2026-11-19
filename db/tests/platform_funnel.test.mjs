import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const dir = new URL("../migrations/", import.meta.url);
const sql = (f) => fs.readFileSync(new URL(f, dir), "utf8");

// A fact_lead és a lead_journey (az éles nézet helyettesítője), valamint a fact_dokirex_billing, a fact_ad_performance_daily és a campaign_class szintetikus;
// a szerepkörök (0027), a csatornák (0033), az epizódok (0040, 0041), a kifogások (0042) és a platform-lépcső (0045) valódiak.
async function setup() {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin;
    grant usage on schema public to anon, authenticated, service_role;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated, service_role;
    insert into auth.users(email) values ('tag@x.hu'), ('nincs@x.hu');
    create table public.fact_lead (lead_id uuid primary key, created_at timestamptz, business_line text not null default 'szemeszet',
      email_hash text, phone_hash text, source text, click_ids jsonb, first_touch jsonb, referrer text);
    create table public.lead_journey (lead_id uuid, created_at timestamptz, day date, business_line text, lead_type text, outcome text,
      submitted boolean, person_key text, utm_source text, utm_medium text, utm_campaign text, click_id_type text, booking_date date, dokirex_booking_id bigint);
    create table public.fact_dokirex_billing (elojegyzes_id bigint, visit_date date, service text, amount numeric, lines integer, dx_status integer, modified_at timestamptz, loaded_at timestamptz);
    create table public.fact_ad_performance_daily (date date, platform text, account_id text, campaign_id text, spend numeric, impressions bigint, clicks bigint, platform_leads numeric);
    create table public.campaign_class (platform text, account_id text, campaign_id text, business_line text);`);
  await db.exec(sql("0027_roles.sql"));
  const id = async (e) => (await db.query("select id from auth.users where email=$1", [e])).rows[0].id;
  const tag = await id("tag@x.hu"), nincs = await id("nincs@x.hu");
  await db.query("delete from user_roles");
  await db.query("insert into user_roles(user_id, role) values ($1,'megtekinto')", [tag]);
  for (const f of ["0033_lead_channels.sql", "0040_lead_episodes.sql", "0041_lead_episode_source_type.sql", "0042_lead_objections.sql", "0045_platform_funnel.sql"]) await db.exec(sql(f));
  let n = 0;
  // o: { daysAgo, person, bl, click ('gclid'|'fbclid'|'ttclid'), source, medium, referrer, outcome, cat (crm kategória), status, apptDaysFromNow, dx }
  const lead = async (o) => {
    const lid = `00000000-0000-0000-0000-${String(++n).padStart(12, "0")}`;
    const person = o.person ?? `p${n}`;
    const at = `(now() - interval '${o.daysAgo ?? 30} days')`;
    const clickIds = o.click ? JSON.stringify({ [o.click]: "x" }) : null;
    await db.query(
      `insert into fact_lead(lead_id, created_at, business_line, email_hash, source, click_ids, first_touch, referrer, crm_status, crm_status_category, crm_updated_at)
       values ($1, ${at}, $2, $3, 'booking', $4::jsonb, $5::jsonb, null, $6, $7, ${o.cat || o.status ? at : "null"})`,
      [lid, o.bl ?? "szemeszet", person, clickIds, o.referrer ? JSON.stringify({ referrer: o.referrer }) : null, o.status ?? (o.cat ? "x" : null), o.cat ?? null]);
    await db.query(
      `insert into lead_journey values ($1, ${at}, (${at} at time zone 'Europe/Budapest')::date, $2, 'idopontfoglalas', $3, true, $4, $5, $6, null, $7,
        ${o.apptDays === undefined ? "null" : `current_date + ${o.apptDays}`}, $8)`,
      [lid, o.bl ?? "szemeszet", o.outcome ?? "adatok_elkuldve", person, o.source ?? null, o.medium ?? null, o.click ?? null, o.dx ?? null]);
    return lid;
  };
  const as = async (uid, fn) => {
    await db.exec(`set role authenticated; select set_config('request.uid', '${uid}', false)`);
    try { return await fn(); } finally { await db.exec("reset role"); }
  };
  const funnel = async (uid, args = "current_date - 120, current_date", ) =>
    Object.fromEntries((await as(uid, () => db.query(`select * from platform_funnel(${args})`))).rows.map((r) => [r.platform, r]));
  return { db, tag, nincs, lead, as, funnel };
}

test("migráció: újrafuttatható, a lead_platform lead-szintű, ezért a felületi szerepkörök nem olvashatják", async () => {
  const { db, tag, as } = await setup();
  await db.exec(sql("0045_platform_funnel.sql"));
  await assert.rejects(() => as(tag, () => db.query("select * from lead_platform")));
  assert.equal((await as(tag, () => db.query("select * from platform_funnel(current_date - 30, current_date)"))).rows.length, 7);   // 6 platform + összesen
});

test("platform-besorolás: kattintási azonosító és UTM, a Meta-fbclid organikus közegnél nem Meta, referrer szerinti organikus", async () => {
  const { db, lead } = await setup();
  await lead({ click: "ttclid", source: "tiktok", medium: "paid" });
  await lead({ source: "tiktok", medium: "paid" });                       // csak UTM
  await lead({ click: "fbclid", source: "facebook", medium: "cpc" });
  await lead({ click: "fbclid", source: "ig", medium: "social" });        // organikus közösségi
  await lead({ click: "gclid" });
  await lead({ source: "google", medium: "cpc" });
  await lead({ source: "google", medium: "organic" });                    // nem Google-hirdetés
  await lead({ referrer: "https://www.google.com/" });                    // organikus keresés
  await lead({});                                                         // semmi
  const r = Object.fromEntries((await db.query("select platform, count(*)::int n from lead_platform group by 1")).rows.map((x) => [x.platform, x.n]));
  assert.deepEqual(r, { tiktok: 2, meta: 1, google: 2, organikus: 3, direkt_ismeretlen: 1 });
});

test("lépcső: személy szinten, az első lead platformja szerint, online + recepciós foglalás, lezárt, kezeletlen", async () => {
  const { db, tag, lead, funnel } = await setup();
  // TikTok: 5 személy
  await lead({ click: "ttclid", outcome: "foglalt", apptDays: -5, dx: 101 });               // online foglalt
  await lead({ click: "ttclid", outcome: "visszahivas", cat: "beirva", status: "beirva_lezer" });   // recepción beírt
  await lead({ click: "ttclid", outcome: "visszahivas", cat: "lezart", status: "nem_alkalmas" });    // lezárt
  await lead({ click: "ttclid", outcome: "adatok_elkuldve" });                              // kezeletlen
  await lead({ click: "ttclid", outcome: "visszahivas", cat: "hivas", status: "hivva_1" });  // kezelt, még folyamatban
  // ugyanaz a személy két leaddel: az első Google, a második TikTok -> egyszer, Google alatt
  await lead({ person: "ketto", daysAgo: 40, click: "gclid", outcome: "adatok_elkuldve" });
  await lead({ person: "ketto", daysAgo: 20, click: "ttclid", outcome: "foglalt", apptDays: 3, dx: 102 });
  const f = await funnel(tag);
  assert.equal(f.tiktok.persons, 5);
  assert.equal(f.tiktok.app_booked, 1);
  assert.equal(f.tiktok.reception_only, 1);
  assert.equal(f.tiktok.booked_total, 2);
  assert.equal(f.tiktok.closed_not_booked, 1);
  assert.equal(f.tiktok.not_handled, 1);
  assert.equal(f.tiktok.handled, 3);
  assert.equal(Number(f.tiktok.booked_pct), 40);
  assert.equal(Number(f.tiktok.app_pct), 20);
  assert.equal(f.google.persons, 1);          // a „ketto” személy
  assert.equal(f.google.booked_total, 1);     // a személy későbbi foglalása a személyhez számít
  assert.equal(f.osszes.persons, 6);
  assert.equal(f.osszes.booked_total, 3);
});

test("érési idő: a 10 napnál frissebb lead nem számít, a paraméterrel állítható", async () => {
  const { tag, lead, funnel } = await setup();
  await lead({ daysAgo: 3, click: "gclid", outcome: "foglalt", apptDays: 5, dx: 1 });
  await lead({ daysAgo: 12, click: "gclid", outcome: "adatok_elkuldve" });
  assert.equal((await funnel(tag)).google.persons, 1);
  assert.equal((await funnel(tag, "current_date - 120, current_date, null, 0")).google.persons, 2);
});

test("megjelenés: csak a már lezajlott online időpontok, a számlázott sor az alsó becslés", async () => {
  const { db, tag, lead, funnel } = await setup();
  await lead({ click: "gclid", outcome: "foglalt", apptDays: -10, dx: 201 });   // lezajlott, számlázott
  await lead({ click: "gclid", outcome: "foglalt", apptDays: -8, dx: 202 });    // lezajlott, nincs számla
  await lead({ click: "gclid", outcome: "foglalt", apptDays: 7, dx: 203 });     // jövőbeli
  await db.query("insert into fact_dokirex_billing(elojegyzes_id, visit_date, amount) values (201, current_date - 10, 15000), (203, current_date + 7, 1)");
  const f = (await funnel(tag)).google;
  assert.equal(f.persons, 3);
  assert.equal(f.past_appointments, 2);
  assert.equal(f.billed, 1);
});

test("költség: a platform költsége, költség / foglalt, rögzítési arány; üzletág-szűrés a campaign_class szerint; az éretlen napok nem számítanak", async () => {
  const { db, tag, lead, funnel } = await setup();
  await lead({ click: "ttclid", outcome: "foglalt", apptDays: 5, dx: 1 });
  await lead({ click: "ttclid", cat: "beirva", status: "beirva_lezer" });
  await lead({ click: "ttclid", outcome: "adatok_elkuldve", bl: "eszteika_plasztika" });
  await db.query(`insert into campaign_class values ('tiktok','a','c1','szemeszet'), ('tiktok','a','c2','eszteika_plasztika')`);
  await db.query(`insert into fact_ad_performance_daily values
    (current_date - 60, 'tiktok', 'a', 'c1', 90000, 1000, 100, 6), (current_date - 50, 'tiktok', 'a', 'c2', 30000, 500, 40, 2),
    (current_date - 2, 'tiktok', 'a', 'c1', 999999, 1, 1, 1)`);   // éretlen nap: nem számít
  const all = (await funnel(tag, "current_date - 120, current_date")).tiktok;
  assert.equal(Number(all.spend), 120000);
  assert.equal(Number(all.platform_leads), 8);
  assert.equal(Number(all.clicks), 140);
  assert.equal(all.persons, 3);
  assert.equal(Number(all.cost_per_booked), 60000);            // 120000 / 2 foglalt
  assert.equal(Number(all.capture_ratio), 0.38);               // 3 / 8
  const sz = (await funnel(tag, "current_date - 120, current_date, 'szemeszet'")).tiktok;
  assert.equal(sz.persons, 2);
  assert.equal(Number(sz.spend), 90000);
  assert.equal(Number((await funnel(tag)).google.spend ?? 0), 0);
});

test("95%-os sáv: a Wilson-sáv az arány körül van, üres platformnál NULL", async () => {
  const { tag, lead, funnel } = await setup();
  for (let i = 0; i < 10; i++) await lead({ click: "gclid", outcome: i < 5 ? "foglalt" : "adatok_elkuldve", apptDays: 5, dx: 300 + i });   // 5/10 = 50%
  const f = await funnel(tag);
  assert.equal(Number(f.google.booked_pct), 50);
  assert.ok(Math.abs(Number(f.google.booked_lo) - 23.7) < 0.2 && Math.abs(Number(f.google.booked_hi) - 76.3) < 0.2);   // Wilson, n = 10
  assert.equal(f.tiktok.booked_pct, null);
  assert.equal(f.tiktok.booked_lo, null);
});

test("jogosultság: csak a tag kap sort, az ismeretlen felhasználó semmit; a CRM indulása a crm_since oszlopban", async () => {
  const { tag, nincs, lead, funnel } = await setup();
  await lead({ click: "gclid", cat: "beirva", status: "beirva_lezer" });
  assert.equal((await funnel(nincs, "current_date - 120, current_date")).google, undefined);
  const f = await funnel(tag);
  assert.ok(f.google.crm_since);
  assert.equal(f.google.booked_total, 1);
});
