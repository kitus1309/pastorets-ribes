-- Base de dades de l'app dels Pastorets de Ribes (Supabase).
-- Totes les dades de la colla són a "registres" (un registre per element) i només les veuen els membres.
-- Cada persona entra amb un codi d'invitació; la sessió és anònima i queda lligada al seu membre.

create table if not exists public.registres (
  col text not null,            -- persona, acte, resposta, llista, enquesta, vot, avis, quota, pagament, pal, config
  id text not null,
  persona text,                 -- per als registres d'una sola persona (vot, resposta, pagament, pal)
  dades jsonb not null default '{}'::jsonb,
  actualitzat timestamptz not null default now(),
  primary key (col, id)
);

create table if not exists public.usuaris (
  uid uuid primary key references auth.users (id) on delete cascade,
  persona text not null,
  creat timestamptz not null default now()
);

create table if not exists public.codis (
  persona text primary key,
  codi text not null unique,
  creat timestamptz not null default now()
);

create table if not exists public.subscripcions (
  endpoint text primary key,
  uid uuid not null references auth.users (id) on delete cascade,
  persona text not null,
  dades jsonb not null,
  creat timestamptz not null default now()
);

create sequence if not exists public.num_membre;

alter table public.registres enable row level security;
alter table public.usuaris enable row level security;
alter table public.codis enable row level security;
alter table public.subscripcions enable row level security;

-- Qui soc i si soc cap (security definer perquè les polítiques no es cridin a si mateixes).
create or replace function public.la_meva_persona() returns text
language sql stable security definer set search_path = public as $$
  select persona from public.usuaris where uid = auth.uid()
$$;

create or replace function public.soc_cap() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (r.dades->>'cap')::boolean from public.registres r
    where r.col = 'persona' and r.id = public.la_meva_persona()), false)
$$;

-- Lectura: qualsevol membre de la colla.
drop policy if exists "membres llegeixen" on public.registres;
create policy "membres llegeixen" on public.registres for select to authenticated
  using (public.la_meva_persona() is not null);

-- Escriptura: els caps tot; la resta només les seves respostes, vots, pals i "he pagat".
drop policy if exists "caps escriuen" on public.registres;
create policy "caps escriuen" on public.registres for all to authenticated
  using (public.soc_cap()) with check (public.soc_cap());

drop policy if exists "membres escriuen el seu" on public.registres;
create policy "membres escriuen el seu" on public.registres for all to authenticated
  using (persona = public.la_meva_persona() and col in ('resposta', 'vot', 'pal', 'pagament'))
  with check (
    persona = public.la_meva_persona()
    and col in ('resposta', 'vot', 'pal', 'pagament')
    and (col <> 'pagament' or dades->>'v' = 'pendent')
  );

drop policy if exists "veig el meu usuari" on public.usuaris;
create policy "veig el meu usuari" on public.usuaris for select to authenticated using (uid = auth.uid());

drop policy if exists "caps veuen codis" on public.codis;
create policy "caps veuen codis" on public.codis for select to authenticated using (public.soc_cap());

drop policy if exists "la meva subscripcio" on public.subscripcions;
create policy "la meva subscripcio" on public.subscripcions for all to authenticated
  using (uid = auth.uid()) with check (uid = auth.uid() and persona = public.la_meva_persona());

-- Número automàtic per a cada membre nou.
create or replace function public.posa_numero() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.col = 'persona' and (new.dades->>'num') is null then
    new.dades := new.dades || jsonb_build_object('num', nextval('public.num_membre'));
  end if;
  new.actualitzat := now();
  return new;
end $$;

drop trigger if exists posa_numero on public.registres;
create trigger posa_numero before insert or update on public.registres
  for each row execute function public.posa_numero();

-- Entrar amb el codi d'invitació.
create or replace function public.entra(p_codi text) returns text
language plpgsql security definer set search_path = public as $$
declare v_persona text;
begin
  if auth.uid() is null then raise exception 'Sense sessió'; end if;
  select persona into v_persona from public.codis where codi = upper(trim(p_codi));
  if v_persona is null then raise exception 'Codi incorrecte'; end if;
  insert into public.usuaris (uid, persona) values (auth.uid(), v_persona)
    on conflict (uid) do update set persona = excluded.persona;
  return v_persona;
end $$;

-- Un cap genera (o renova) el codi d'un membre. Els codis antics deixen de funcionar.
create or replace function public.nou_codi(p_persona text) returns text
language plpgsql security definer set search_path = public as $$
declare v_codi text; v_lletres text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if not public.soc_cap() then raise exception 'Només els caps'; end if;
  loop
    v_codi := '';
    for i in 1..6 loop
      v_codi := v_codi || substr(v_lletres, 1 + floor(random() * length(v_lletres))::int, 1);
    end loop;
    exit when not exists (select 1 from public.codis where codi = v_codi);
  end loop;
  insert into public.codis (persona, codi) values (p_persona, v_codi)
    on conflict (persona) do update set codi = excluded.codi, creat = now();
  -- Treu les sessions antigues d'aquest membre.
  delete from public.usuaris where persona = p_persona;
  return v_codi;
end $$;

revoke all on function public.entra(text) from public, anon;
revoke all on function public.nou_codi(text) from public, anon;
grant execute on function public.entra(text) to authenticated;
grant execute on function public.nou_codi(text) to authenticated;

-- Canvis en directe.
do $$ begin
  alter publication supabase_realtime add table public.registres;
exception when duplicate_object then null; end $$;

-- Quan s'esborra un membre, també se'n treuen el codi, les sessions i les notificacions.
create or replace function public.neteja_persona() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.col = 'persona' then
    delete from public.codis where persona = old.id;
    delete from public.usuaris where persona = old.id;
    delete from public.subscripcions where persona = old.id;
    delete from public.google_comptes where persona = old.id;
    delete from public.google_enllacos where persona = old.id;
  end if;
  return old;
end $$;

drop trigger if exists neteja_persona on public.registres;
create trigger neteja_persona after delete on public.registres
  for each row execute function public.neteja_persona();

-- Claus de les notificacions. Sense cap política: només hi arriba el servidor (funció "notifica").
create table if not exists public.vapid (
  id int primary key,
  publica text not null,
  privada text not null
);
alter table public.vapid enable row level security;

-- Recordatori una hora abans de cada assaig: el cron crida la funció "notifica" cada 5 minuts.
-- La taula evita avisar dues vegades del mateix assaig. Sense cap política: només hi arriba el servidor.
create table if not exists public.recordatoris (
  acte text not null,
  data text not null,
  enviat timestamptz not null default now(),
  primary key (acte, data)
);
alter table public.recordatoris enable row level security;
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('recordatori-assajos') where exists (select 1 from cron.job where jobname = 'recordatori-assajos');
select cron.schedule('recordatori-assajos', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://hzktanyxbltbgbbyzrii.supabase.co/functions/v1/notifica',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{"recordatori": true}'::jsonb
  );
$$);

-- El full d'assistència mana: la funció "full" el llegeix cada 5 minuts i posa l'assistència a l'app.
select cron.unschedule('sincronitza-full') where exists (select 1 from cron.job where jobname = 'sincronitza-full');
select cron.schedule('sincronitza-full', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://hzktanyxbltbgbbyzrii.supabase.co/functions/v1/full',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{"sincronitza": true}'::jsonb
  );
$$);

-- Estat dels mòbils: cada membre diu si té l'app instal·lada; els caps ho veuen amb els avisos.
alter table public.usuaris add column if not exists instal_lada boolean not null default false;
alter table public.usuaris add column if not exists vist timestamptz;

-- Última vegada que s'ha obert amb l'app instal·lada. Per als que ja la tenien, es comença a comptar des de l'última entrada.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'usuaris' and column_name = 'vist_app') then
    alter table public.usuaris add column vist_app timestamptz;
    update public.usuaris set vist_app = coalesce(vist, now()) where instal_lada;
  end if;
end $$;

-- La fan servir les versions velles de l'app que encara queden desades als mòbils: el "false" només vol dir "navegador".
create or replace function public.marca_dispositiu(p_instal_lada boolean) returns void
language sql security definer set search_path = public as $$
  update public.usuaris set instal_lada = instal_lada or p_instal_lada, vist = now(),
    vist_app = case when p_instal_lada then now() else vist_app end where uid = auth.uid();
$$;
grant execute on function public.marca_dispositiu(boolean) to authenticated;

-- true: s'obre instal·lada; false: el navegador confirma que no hi és (desinstal·lada); null: navegador, no se sap.
create or replace function public.marca_app(p_estat boolean) returns void
language sql security definer set search_path = public as $$
  update public.usuaris set instal_lada = coalesce(p_estat, instal_lada), vist = now(),
    vist_app = case when p_estat then now() else vist_app end where uid = auth.uid();
$$;
revoke all on function public.marca_app(boolean) from public, anon;
grant execute on function public.marca_app(boolean) to authenticated;

-- Els caps veuen qui té l'app i qui té els avisos; les dates de l'última connexió, només el dev.
-- app: 'si', 'potser' (fa 14 dies que no l'obre), 'treta' (desinstal·lada) o 'no'.
create or replace function public.soc_dev() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (r.dades->>'admin')::boolean from public.registres r
    where r.col = 'persona' and r.id = public.la_meva_persona()), false)
$$;

drop function if exists public.estat_dispositius();
create function public.estat_dispositius()
returns table (persona text, instal_lada boolean, avisos boolean, vist timestamptz, vist_app timestamptz, app text)
language plpgsql security definer set search_path = public as $$
declare v_dev boolean := public.soc_dev();
begin
  if not public.soc_cap() then raise exception 'Només els caps'; end if;
  return query
    select u.persona, bool_or(u.instal_lada),
      exists (select 1 from public.subscripcions s where s.persona = u.persona),
      case when v_dev then max(u.vist) end, case when v_dev then max(u.vist_app) end,
      case when bool_or(u.instal_lada) then case when max(u.vist_app) < now() - interval '14 days' then 'potser' else 'si' end
        when max(u.vist_app) is not null then 'treta' else 'no' end
    from public.usuaris u group by u.persona;
end $$;
grant execute on function public.estat_dispositius() to authenticated;

-- Comptes de Google connectats (un per persona). Només hi accedeix el servidor: cap política per als membres.
create table if not exists public.google_comptes (
  persona text primary key,
  correu text,
  refresh text not null,
  fulls jsonb not null default '[]'::jsonb,
  actualitzat timestamptz not null default now()
);
alter table public.google_comptes enable row level security;

-- Enllaços d'un sol ús per connectar Google des del navegador (15 minuts).
create table if not exists public.google_enllacos (
  codi text primary key,
  persona text not null,
  caduca timestamptz not null
);
alter table public.google_enllacos enable row level security;
