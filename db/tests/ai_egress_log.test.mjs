import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const dir = new URL("../migrations/", import.meta.url);
const sql = (f) => fs.readFileSync(new URL(f, dir), "utf8");

async function setup() {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated, service_role;
    insert into auth.users(email) values ('admin@x.hu'), ('elemzo@x.hu'), ('tag@x.hu');`);
  await db.exec(sql("0027_roles.sql"));
  const uid = async (e) => (await db.query("select id from auth.users where email=$1", [e])).rows[0].id;
  const admin = await uid("admin@x.hu"), elemzo = await uid("elemzo@x.hu"), tag = await uid("tag@x.hu");
  await db.query("delete from user_roles");
  await db.query("insert into user_roles(user_id, role) values ($1,'admin'), ($2,'elemzo'), ($3,'megtekinto')", [admin, elemzo, tag]);
  await db.exec(sql("0046_ai_egress_log.sql"));
  return { db, admin, elemzo, tag };
}
async function as(db, role, uid, fn) {
  await db.exec(`set role ${role}; select set_config('request.uid', '${uid ?? ""}', false)`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}
const row = (db, o = {}) =>
  db.query(
    `insert into ai_egress_log(provider_host, model, exposure_mode, tools, rows_sent, bytes_sent, redactions, payload_sha256, status, created_at)
     values ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9, coalesce($10::timestamptz, now())) returning id`,
    [o.host ?? "ai.example", o.model ?? "m1", o.mode ?? "standard", JSON.stringify(o.tools ?? ["get_overview"]), o.rows ?? 3, o.bytes ?? 1000,
     o.red ?? 2, o.sha ?? "a".repeat(64), o.status ?? "sent", o.at ?? null],
  );

test("a tábla és a védelmek létrejönnek; a RLS be van kapcsolva; a migráció tartalmat nem tárol", async () => {
  const { db } = await setup();
  const t = (await db.query("select relrowsecurity from pg_class where oid = 'public.ai_egress_log'::regclass")).rows[0];
  assert.equal(t.relrowsecurity, true);
  const cols = (await db.query("select column_name from information_schema.columns where table_name='ai_egress_log' order by ordinal_position")).rows.map((r) => r.column_name);
  assert.ok(!cols.some((c) => /content|body|prompt|question|payload$/.test(c)), "nincs tartalom-oszlop: " + cols.join(","));
  assert.ok(cols.includes("payload_sha256"));
});

test("csak az admin olvassa; az elemző és a megtekintő nem lát sort, és a havi összesítőjük 0", async () => {
  const { db, admin, elemzo, tag } = await setup();
  await row(db);
  await row(db, { bytes: 500, red: 1 });
  const seen = async (uid) => as(db, "authenticated", uid, async () => Number((await db.query("select count(*) n from ai_egress_log")).rows[0].n));
  assert.equal(await seen(admin), 2);
  assert.equal(await seen(elemzo), 0);
  assert.equal(await seen(tag), 0);
  const stats = (uid) => as(db, "authenticated", uid, async () => (await db.query("select * from ai_egress_month_stats()")).rows[0]);
  const n = (r) => ({ calls: Number(r.calls), bytes: Number(r.bytes), redactions: Number(r.redactions) });
  assert.deepEqual(n(await stats(admin)), { calls: 2, bytes: 1500, redactions: 3 });
  assert.deepEqual(n(await stats(elemzo)), { calls: 0, bytes: 0, redactions: 0 });
});

test("írni csak a service_role tud; az authenticated és az anon nem", async () => {
  const { db, admin } = await setup();
  await assert.rejects(as(db, "authenticated", admin, () => row(db)));
  await assert.rejects(as(db, "anon", null, () => row(db)));
  await as(db, "service_role", null, () => row(db));
  assert.equal(Number((await db.query("select count(*) n from ai_egress_log")).rows[0].n), 1);
});

test("csak a még 'sent' sor státusza tölthető ki; minden más módosítás és a lezárt sor módosítása hiba (a service_role-nak is)", async () => {
  const { db } = await setup();
  const id = (await row(db)).rows[0].id;
  await as(db, "service_role", null, () => db.query("update ai_egress_log set status='http_200' where id=$1", [id]));
  assert.equal((await db.query("select status from ai_egress_log where id=$1", [id])).rows[0].status, "http_200");
  // lezárt sor már nem módosítható
  await assert.rejects(as(db, "service_role", null, () => db.query("update ai_egress_log set status='http_500' where id=$1", [id])), /immutable/);
  // más oszlop nem módosítható még a 'sent' soron sem
  const id2 = (await row(db)).rows[0].id;
  for (const set of ["bytes_sent = 1", "tools = '[]'::jsonb", "payload_sha256 = null", "rows_sent = 0", "redactions = 0", "provider_host = 'x'"])
    await assert.rejects(as(db, "service_role", null, () => db.query(`update ai_egress_log set ${set}, status='http_200' where id=$1`, [id2])), /immutable/, set);
  assert.equal((await db.query("select status, bytes_sent from ai_egress_log where id=$1", [id2])).rows[0].status, "sent");
});

test("90 napnál fiatalabb sor nem törölhető, a régebbi igen; a tábla nem üríthető", async () => {
  const { db } = await setup();
  const young = (await row(db)).rows[0].id;
  const old = (await row(db, { at: "2026-01-01T00:00:00Z", status: "http_200" })).rows[0].id;
  await assert.rejects(as(db, "service_role", null, () => db.query("delete from ai_egress_log where id=$1", [young])), /younger than 90 days/);
  await as(db, "service_role", null, () => db.query("delete from ai_egress_log where id=$1", [old]));
  assert.equal(Number((await db.query("select count(*) n from ai_egress_log")).rows[0].n), 1);
  await assert.rejects(db.exec("truncate table ai_egress_log"), /cannot be truncated/);
  assert.equal(Number((await db.query("select count(*) n from ai_egress_log")).rows[0].n), 1);
});

test("a megőrzési függvény csak a 90 napnál régebbi sorokat törli, és csak a service_role hívhatja", async () => {
  const { db, admin } = await setup();
  await row(db);
  await row(db, { at: "2026-01-01T00:00:00Z", status: "http_200" });
  await row(db, { at: "2026-02-01T00:00:00Z", status: "http_200" });
  for (const [role, uid] of [["authenticated", admin], ["anon", null]])
    await assert.rejects(as(db, role, uid, () => db.query("select ai_egress_log_cleanup()")));
  const n = await as(db, "service_role", null, async () => (await db.query("select ai_egress_log_cleanup() n")).rows[0].n);
  assert.equal(Number(n), 2);
  assert.equal(Number((await db.query("select count(*) n from ai_egress_log")).rows[0].n), 1);
});

test("a migráció nem állítja be az Asszisztens kapcsolóját, és más táblához nem nyúl", async () => {
  const { db } = await setup();
  const t = (await db.query("select count(*) n from pg_class where relkind='r' and relnamespace = 'public'::regnamespace and relname not in ('user_roles','role_audit','ai_egress_log')")).rows[0];
  assert.equal(Number(t.n), 0);
  assert.equal(fs.readFileSync(new URL("0046_ai_egress_log.sql", dir), "utf8").includes("private_settings"), true); // csak a megjegyzésben szerepel
  assert.ok(!/insert\s+into\s+(public\.)?private_settings/i.test(sql("0046_ai_egress_log.sql")));
});
