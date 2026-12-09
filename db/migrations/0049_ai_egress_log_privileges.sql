-- AI-adathatár: az ai_egress_log legkisebb jogosultsága (0049, tervezet, jóváhagyásra).
-- Miért: a 0046 csak a SELECT-et adta az authenticated szerepnek, de a Lovable Cloud (Supabase) alapértelmezett jogai
-- (alter default privileges ... grant all) az új táblán az anon és az authenticated szerepnek is minden jogot megadtak,
-- a service_role-nak pedig TRUNCATE-ot és más felesleges jogokat is. Védelem eddig is volt (RLS: csak admin olvas, írási
-- policy nincs; a trigger a TRUNCATE-ot, a módosítást és a 90 napnál fiatalabb törlést tiltja), de a jog is a legkisebb legyen.
-- Csak jogosultság; adat, szerkezet és trigger nem változik. Idempotens (többször futtatva ugyanazt adja).
revoke all on public.ai_egress_log from public, anon;
revoke all on public.ai_egress_log from authenticated;
grant select on public.ai_egress_log to authenticated;
revoke all on public.ai_egress_log from service_role;
grant select, insert, update, delete on public.ai_egress_log to service_role;
