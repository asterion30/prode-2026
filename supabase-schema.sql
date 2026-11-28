-- Schema for Prode 2026

-- Users table (Extends Supabase Auth users)
create table if not exists public.users (
  id uuid references auth.users on delete cascade not null primary key,
  alias text not null,              -- Se mantiene por compatibilidad; se setea como 'nombre apellido'
  nombre text not null default '',
  apellido text not null default '',
  legajo text not null default '',
  score integer default 0,
  is_banned boolean default false,
  last_jackpot_win text default null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Índice único en legajo para evitar doble registro con el mismo número
-- Se permite legajo vacío solo en la fila vacía de migración.
create unique index if not exists users_legajo_unique
  on public.users (legajo)
  where legajo != '';

-- Matches table
-- We can seed matches from the frontend or have an admin do it.
create table if not exists public.matches (
  id text primary key,
  stage text not null,
  home_team text not null,
  away_team text not null,
  match_date timestamp with time zone not null,
  home_flag text not null,
  away_flag text not null,
  home_goals text,
  away_goals text,
  qualified_team text,
  status text default 'pending',
  tbd boolean default false
);

-- Predictions table
create table if not exists public.predictions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users on delete cascade not null,
  match_id text not null, -- Removed foreign key constraint to matches if we just push mock matches directly. If we want it strictly relational we can add references public.matches(id).
  result text,
  home_goals text,
  away_goals text,
  qualified_team text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, match_id)
);

-- Enable RLS
alter table public.users enable row level security;
-- alter table public.matches enable row level security; -- Matches can be public without RLS if we allow all reads
alter table public.predictions enable row level security;

-- Policies for public.users
-- El ranking público solo ve nombre, apellido y score (no legajo).
-- Para restringir columnas especificas en Supabase se usa una VIEW pública.
create policy "Users can view all users" 
  on public.users for select 
  using ( true );

create policy "Users can insert their own profile" 
  on public.users for insert 
  with check ( auth.uid() = id );

create policy "Users can update own profile" 
  on public.users for update 
  using ( auth.uid() = id )
  with check ( auth.uid() = id );

-- Política de actualización administrativa: restringida exclusivamente al superadministrador
create policy "Admin puede actualizar cualquier perfil"
  on public.users for update
  using ( (auth.jwt() ->> 'email') = 'asterion30@gmail.com' )
  with check ( (auth.jwt() ->> 'email') = 'asterion30@gmail.com' );

-- Política de eliminación administrativa: restringida exclusivamente al superadministrador
create policy "Admin puede eliminar usuarios"
  on public.users for delete
  using ( (auth.jwt() ->> 'email') = 'asterion30@gmail.com' );

-- Policies for public.matches
-- Matches can be globally readable
alter table public.matches enable row level security;
create policy "Matches are readable by everyone"
  on public.matches for select
  using ( true );

-- Inserción y actualización de partidos restringida al superadministrador
create policy "Solo admin puede insertar partidos"
  on public.matches for insert
  with check ( (auth.jwt() ->> 'email') = 'asterion30@gmail.com' );

create policy "Solo admin puede actualizar partidos"
  on public.matches for update
  using ( (auth.jwt() ->> 'email') = 'asterion30@gmail.com' )
  with check ( (auth.jwt() ->> 'email') = 'asterion30@gmail.com' );

-- Policies for public.predictions
create policy "Users can view all predictions" 
  on public.predictions for select 
  using ( true );

create policy "Users can insert their own predictions" 
  on public.predictions for insert 
  with check ( auth.uid() = user_id );

create policy "Users can update their own predictions" 
  on public.predictions for update 
  using ( auth.uid() = user_id )
  with check ( auth.uid() = user_id );

-- Realtime Configuration
begin; 
  -- remove the supabase_realtime publication
  drop publication if exists supabase_realtime; 
  -- re-create the publication but don't enable it for any tables
  create publication supabase_realtime; 
commit;
-- add tables to the publication
alter publication supabase_realtime add table public.users;
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.predictions;

-- ==========================================
-- LEADERBOARD CALCULATION FUNCTION
-- ==========================================
-- This function calculates the score for all users.
-- Call this from the SQL Editor every time a match finishes, or set up a Supabase Edge Function/Cron.

create or replace function public.calculate_scores() returns void as $$
declare
  u record;
  p record;
  m record;
  total_score int;
  match_res text;
  actual_qualified text;
begin
  for u in select id from public.users loop
    total_score := 0;
    
    for p in select * from public.predictions where user_id = u.id loop
      select * into m from public.matches where id = p.match_id;
      
      if m.status = 'finished' and m.home_goals is not null and m.away_goals is not null then
          
          -- Calculate actual match result
          if m.home_goals::int > m.away_goals::int then 
             match_res := 'L';
             actual_qualified := m.home_team;
          elsif m.away_goals::int > m.home_goals::int then 
             match_res := 'V';
             actual_qualified := m.away_team;
          else 
             match_res := 'E';
             actual_qualified := m.qualified_team;
          end if;
          
          if m.stage = 'groups' then
             if p.result = match_res then
                total_score := total_score + 1;
                if p.home_goals = m.home_goals and p.away_goals = m.away_goals then
                   total_score := total_score + 2;
                end if;
             end if;
          else
             -- En etapas eliminatorias: si hay empate, para ganar el punto de resultado se debe acertar el empate Y el equipo clasificado.
             if match_res = 'E' then
                if p.result = 'E' and p.qualified_team is not null and actual_qualified is not null and p.qualified_team = actual_qualified then
                   total_score := total_score + 1;
                   if p.home_goals = m.home_goals and p.away_goals = m.away_goals then
                      total_score := total_score + 2;
                   end if;
                end if;
             else
                if p.result = match_res then
                   total_score := total_score + 1;
                   if p.home_goals = m.home_goals and p.away_goals = m.away_goals then
                      total_score := total_score + 2;
                   end if;
                end if;
             end if;
          end if;
      end if;
    end loop;
    
    update public.users set score = total_score where id = u.id;
  end loop;
end;
$$ language plpgsql security definer set search_path = '';

-- ==========================================
-- ESPECIALES TABLE
-- ==========================================
drop table if exists public.especiales cascade;

create table public.especiales (
  user_id uuid references public.users on delete cascade not null primary key,
  favorito text,
  sorpresa text,
  decepcion text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Grant explicit privileges to prevent default permission override issues
grant all on table public.especiales to postgres;
grant all on table public.especiales to authenticated;
grant all on table public.especiales to anon;
grant all on table public.especiales to service_role;

alter table public.especiales enable row level security;

create policy "Users can view all especiales" 
  on public.especiales for select 
  using ( true );

create policy "Users can insert their own especiales" 
  on public.especiales for insert 
  with check ( auth.uid() = user_id );

create policy "Users can update their own especiales" 
  on public.especiales for update 
  using ( auth.uid() = user_id )
  with check ( auth.uid() = user_id );

-- ============================================================
-- EXPLICIT GRANTS FOR SUPABASE DATA API (POST-OCTOBER 2026)
-- Requerimiento obligatorio: PostgREST exige permisos explícitos
-- sobre tablas para roles anon, authenticated y service_role.
-- ============================================================
grant usage on schema public to anon, authenticated, service_role;

-- Grants for public.users
grant select on table public.users to anon;
grant select, insert, update, delete on table public.users to authenticated;
grant all on table public.users to service_role;
grant all on table public.users to postgres;

-- Grants for public.matches
grant select on table public.matches to anon;
grant select, insert, update, delete on table public.matches to authenticated;
grant all on table public.matches to service_role;
grant all on table public.matches to postgres;

-- Grants for public.predictions
grant select on table public.predictions to anon;
grant select, insert, update, delete on table public.predictions to authenticated;
grant all on table public.predictions to service_role;
grant all on table public.predictions to postgres;


