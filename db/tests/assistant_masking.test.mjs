import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const dir = new URL("../migrations/", import.meta.url);
const sql = (f) => fs.readFileSync(new URL(f, dir), "utf8");

// A Hub meglévő tábláinak helyettesítője (mint az assistant_folders tesztben).
async function setup() {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated, service_role;
    create table public.assistant_conversation (id uuid primary key default gen_random_uuid(), user_id uuid not null, title text, created_at timestamptz not null default now());
    create table public.assistant_message (id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.assistant_conversation(id) on delete cascade, role text, content text, created_at timestamptz not null default now());
    alter table public.assistant_conversation enable row level security;
    alter table public.assistant_message enable row level security;
    create policy conv_owner_all on public.assistant_conversation for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
    create policy msg_owner_all on public.assistant_message for all to authenticated
      using (exists (select 1 from public.assistant_conversation c where c.id = conversation_id and c.user_id = auth.uid()))
      with check (exists (select 1 from public.assistant_conversation c where c.id = conversation_id and c.user_id = auth.uid()));
    grant all on public.assistant_conversation, public.assistant_message to authenticated;
    insert into auth.users(email) values ('a@x.hu'), ('b@x.hu')`);
  const id = async (e) => (await db.query("select id from auth.users where email=$1", [e])).rows[0].id;
  const a = await id("a@x.hu"), b = await id("b@x.hu");
  await db.query(`insert into assistant_conversation(id, user_id, title) values ('00000000-0000-0000-0000-0000000000a1', $1, 'régi')`, [a]);
  await db.query(`insert into assistant_message(conversation_id, role, content) values ('00000000-0000-0000-0000-0000000000a1', 'assistant', 'régi válasz')`);
  await db.exec(sql("0048_assistant_masking.sql"));
  return { db, a, b };
}
async function as(db, uid, fn) {
  await db.exec(`set role authenticated; select set_config('request.uid', '${uid}', false)`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}
const A1 = "00000000-0000-0000-0000-0000000000a1";

test("a meglévő sorok: üres álnév-térkép és NULL maszkolt szöveg (az még nem küldhető a modellnek); a valós szöveg változatlan", async () => {
  const { db } = await setup();
  const c = (await db.query("select alias_map from assistant_conversation where id=$1", [A1])).rows[0];
  assert.deepEqual(c.alias_map, {});
  const m = (await db.query("select content, content_masked from assistant_message")).rows[0];
  assert.equal(m.content, "régi válasz");
  assert.equal(m.content_masked, null);
});

test("a tulajdonos írja és olvassa a saját térképét és maszkolt szövegét; más felhasználó nem látja és nem írja", async () => {
  const { db, a, b } = await setup();
  await as(db, a, () => db.query(`update assistant_conversation set alias_map = $1::jsonb where id = $2`, [JSON.stringify({ "Kampány-7F3A": "Valós kampánynév" }), A1]));
  await as(db, a, () => db.query(`update assistant_message set content_masked = 'Kampány-7F3A romlott' where conversation_id = $1`, [A1]));
  const own = await as(db, a, async () => (await db.query("select alias_map from assistant_conversation where id=$1", [A1])).rows[0]);
  assert.deepEqual(own.alias_map, { "Kampány-7F3A": "Valós kampánynév" });
  const other = await as(db, b, async () => (await db.query("select count(*) n from assistant_conversation")).rows[0]);
  assert.equal(Number(other.n), 0);
  const otherMsg = await as(db, b, async () => (await db.query("select count(*) n from assistant_message")).rows[0]);
  assert.equal(Number(otherMsg.n), 0);
  // más felhasználó nem írhat a térképbe (a sor nem látható, nincs módosított sor)
  const upd = await as(db, b, () => db.query("update assistant_conversation set alias_map = '{\"x\":\"y\"}'::jsonb where id = $1 returning id", [A1]));
  assert.equal(upd.rows.length, 0);
  assert.deepEqual((await db.query("select alias_map from assistant_conversation where id=$1", [A1])).rows[0].alias_map, { "Kampány-7F3A": "Valós kampánynév" });
});

test("új beszélgetés alapértéke: üres térkép; új üzenet maszkolt szöveg nélkül NULL; a migráció újrafuttatható és más oszlopot nem érint", async () => {
  const { db, a } = await setup();
  const cid = (await as(db, a, () => db.query("insert into assistant_conversation(user_id, title) values ($1, 'új') returning id", [a]))).rows[0].id;
  assert.deepEqual((await db.query("select alias_map from assistant_conversation where id=$1", [cid])).rows[0].alias_map, {});
  await as(db, a, () => db.query("insert into assistant_message(conversation_id, role, content) values ($1,'user','kérdés')", [cid]));
  assert.equal((await db.query("select content_masked from assistant_message where conversation_id=$1", [cid])).rows[0].content_masked, null);
  const before = (await db.query("select column_name from information_schema.columns where table_name in ('assistant_conversation','assistant_message') order by table_name, column_name")).rows.map((r) => r.column_name);
  await db.exec(sql("0048_assistant_masking.sql"));
  const after = (await db.query("select column_name from information_schema.columns where table_name in ('assistant_conversation','assistant_message') order by table_name, column_name")).rows.map((r) => r.column_name);
  assert.deepEqual(after, before);
  assert.deepEqual(before.filter((c) => ["alias_map", "content_masked"].includes(c)).sort(), ["alias_map", "content_masked"]);
});
