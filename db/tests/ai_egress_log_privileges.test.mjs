import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const dir = new URL("../migrations/", import.meta.url);
const sql = (f) => fs.readFileSync(new URL(f, dir), "utf8");

// A Lovable Cloud alapértelmezett jogait utánozza: az új táblán anon és authenticated minden jogot kap (ez volt a 0046 után az éles állapot).
async function setup(withFix) {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated, service_role;
    insert into auth.users(email) values ('admin@x.hu'), ('tag@x.hu');`);
  await db.exec(sql("0027_roles.sql"));
  const uid = async (e) => (await db.query("select id from auth.users where email=$1", [e])).rows[0].id;
  const admin = await uid("admin@x.hu"), tag = await uid("tag@x.hu");
  await db.query("delete from user_roles");
  await db.query("insert into user_roles(user_id, role) values ($1,'admin'), ($2,'megtekinto')", [admin, tag]);
  await db.exec(sql("0046_ai_egress_log.sql"));
  if (withFix) await db.exec(sql("0049_ai_egress_log_privileges.sql"));
  return { db, admin, tag };
}
const priv = async (db, role, p) =>
  (await db.query("select has_table_privilege($1, 'public.ai_egress_log', $2) as v", [role, p])).rows[0].v;
async function as(db, role, uid, fn) {
  await db.exec(`set role ${role}; select set_config('request.uid', '${uid ?? ""}', false)`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}
const insertSql = `insert into ai_egress_log(provider_host, model, exposure_mode, status) values ('ai.example','m1','standard','sent') returning id`;

test("a hiba bizonyítása: a 0046 után (a 0049 nélkül) az alapértelmezett jogok felesleges jogokat adnak", async () => {
  const { db } = await setup(false);
  assert.equal(await priv(db, "anon", "INSERT"), true);
  assert.equal(await priv(db, "authenticated", "DELETE"), true);
  assert.equal(await priv(db, "service_role", "TRUNCATE"), true);
});

test("a 0049 után: anon semmit; authenticated csak SELECT; service_role SELECT/INSERT/UPDATE/DELETE, TRUNCATE nem", async () => {
  const { db } = await setup(true);
  for (const p of ["SELECT", "INSERT", "UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER"]) {
    assert.equal(await priv(db, "anon", p), false, "anon " + p);
  }
  assert.equal(await priv(db, "authenticated", "SELECT"), true);
  for (const p of ["INSERT", "UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER"]) {
    assert.equal(await priv(db, "authenticated", p), false, "authenticated " + p);
  }
  for (const p of ["SELECT", "INSERT", "UPDATE", "DELETE"]) assert.equal(await priv(db, "service_role", p), true, "service_role " + p);
  for (const p of ["TRUNCATE", "REFERENCES", "TRIGGER"]) assert.equal(await priv(db, "service_role", p), false, "service_role " + p);
});

test("a működés nem sérül: a service_role ír és lezár, az admin olvas, a megtekintő nem lát sort, a havi összesítő él", async () => {
  const { db, admin, tag } = await setup(true);
  const id = (await as(db, "service_role", null, () => db.query(insertSql))).rows[0].id;
  await as(db, "service_role", null, () => db.query("update ai_egress_log set status='ok' where id=$1", [id]));
  const seen = (uid) => as(db, "authenticated", uid, async () => Number((await db.query("select count(*) n from ai_egress_log")).rows[0].n));
  assert.equal(await seen(admin), 1);
  assert.equal(await seen(tag), 0);
  const stats = await as(db, "authenticated", admin, async () => (await db.query("select * from ai_egress_month_stats()")).rows[0]);
  assert.equal(Number(stats.calls), 1);
  await assert.rejects(() => as(db, "authenticated", admin, () => db.query(insertSql)), /permission denied/);
  await assert.rejects(() => as(db, "anon", null, () => db.query("select 1 from ai_egress_log")), /permission denied/);
});

test("a TRUNCATE a service_role-nak már jogosultsággal sem megy, és a trigger-védelem megmarad", async () => {
  const { db } = await setup(true);
  await as(db, "service_role", null, () => db.query(insertSql));
  await assert.rejects(() => as(db, "service_role", null, () => db.query("truncate ai_egress_log")), /permission denied/);
  await assert.rejects(() => db.query("truncate ai_egress_log"), /cannot be truncated/);
});

test("idempotens: a 0049 kétszer futtatva ugyanazt az állapotot adja", async () => {
  const { db } = await setup(true);
  await db.exec(sql("0049_ai_egress_log_privileges.sql"));
  assert.equal(await priv(db, "anon", "SELECT"), false);
  assert.equal(await priv(db, "authenticated", "SELECT"), true);
  assert.equal(await priv(db, "service_role", "TRUNCATE"), false);
});
