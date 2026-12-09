-- AI-adathatár: napló arról, mi ment ki az Asszisztens AI-szolgáltatója felé (0046, tervezet, jóváhagyásra).
-- Csak a Lovable Cloud (Supabase) adatbázisra való. Új tábla, nincs hatása a meglévő adatra.
--
-- Egy sor = egy kimenő AI-kérés lépése. Csak méretet, darabszámot és a kérés SHA-256 ujjlenyomatát tárolja, TARTALMAT SOHA
-- (sem kérdést, sem eszközeredményt). A sort az alkalmazás a kérés elindítása ELŐTT írja ("sent" státusszal); ha a sor nem
-- írható, a hívás el sem indul. A kérés végén csak a státusz töltődik ki.
--
-- Védelem (a szerver számára is): lezárt sor nem módosítható, 90 napnál fiatalabb sor nem törölhető, a tábla nem üríthető (TRUNCATE).
-- Figyelem: a táblatulajdonos / adatbázis-szuperfelhasználó a triggereket kikapcsolhatja; ez a védelem véletlen és alkalmazásszintű
-- módosítás ellen véd, nem a teljes jogú adatbázis-hozzáférés ellen.
--
-- Előfeltétel: 0027 (app_role, has_role). Az alkalmazás a bekapcsolást a private_settings.assistant_enabled = 'true' értékkel végzi;
-- ez a migráció azt NEM állítja be (hiányzó érték = az Asszisztens ki van kapcsolva).

create table public.ai_egress_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid,
  conversation_id uuid,
  provider_host text not null,
  model text not null,
  exposure_mode text not null,
  tools jsonb not null default '[]'::jsonb,
  rows_sent integer not null default 0,
  bytes_sent bigint not null default 0,
  redactions integer not null default 0,
  payload_sha256 text,
  status text not null
);
comment on table public.ai_egress_log is 'Egy sor = egy kimenő AI-kérés lépése. Méret, darabszám és a kérés ujjlenyomata; tartalom soha.';
create index ai_egress_log_created_idx on public.ai_egress_log (created_at desc);

-- GRANT előbb, a RLS bekapcsolása előtt (a Lovable-szabály szerinti sorrend).
grant select on public.ai_egress_log to authenticated;
grant select, insert, update, delete on public.ai_egress_log to service_role;

alter table public.ai_egress_log enable row level security;

create policy "Admins read the AI egress log"
  on public.ai_egress_log for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Védelem minden szerepre, a szerverre is: csak a még "sent" státuszú sor státusza tölthető ki; 90 napnál fiatalabb sor nem törölhető.
create function public.ai_egress_log_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if old.status <> 'sent' or (to_jsonb(new) - 'status') <> (to_jsonb(old) - 'status') then
      raise exception 'ai_egress_log rows are immutable';
    end if;
    return new;
  end if;
  if old.created_at > now() - interval '90 days' then
    raise exception 'ai_egress_log rows younger than 90 days cannot be deleted';
  end if;
  return old;
end $$;

create trigger ai_egress_log_guard
  before update or delete on public.ai_egress_log
  for each row execute function public.ai_egress_log_guard();

-- A tábla nem üríthető (a sorszintű trigger a TRUNCATE-re nem fut le).
create function public.ai_egress_log_no_truncate() returns trigger
language plpgsql set search_path = public as $$
begin
  raise exception 'ai_egress_log cannot be truncated';
end $$;

create trigger ai_egress_log_no_truncate
  before truncate on public.ai_egress_log
  for each statement execute function public.ai_egress_log_no_truncate();

-- Megőrzés: a 90 napnál régebbi sorokat törli. Nincs ütemezve; üzemeltetés futtatja, amikor akarja.
create function public.ai_egress_log_cleanup() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  delete from public.ai_egress_log where created_at < now() - interval '90 days';
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.ai_egress_log_cleanup() from public, anon, authenticated;
grant execute on function public.ai_egress_log_cleanup() to service_role;

-- Havi összesítő; a hívó jogával fut, ezért számot csak az admin lát (a többieknek a RLS miatt 0).
create function public.ai_egress_month_stats()
returns table(calls bigint, bytes bigint, redactions bigint)
language sql stable security invoker set search_path = public as $$
  select count(*)::bigint, coalesce(sum(bytes_sent), 0)::bigint, coalesce(sum(redactions), 0)::bigint
  from public.ai_egress_log
  where created_at >= date_trunc('month', now())
$$;
revoke execute on function public.ai_egress_month_stats() from public, anon;
grant execute on function public.ai_egress_month_stats() to authenticated, service_role;
