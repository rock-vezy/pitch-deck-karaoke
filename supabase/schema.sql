-- Pitch Deck Karaoke voting. Safe to run more than once.
-- Supabase → SQL Editor → paste → Run (or: psql "$DATABASE_URL" -f supabase/schema.sql)
create table if not exists rounds (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  presenter text not null,
  deck_title text not null,
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);
create index if not exists rounds_room_idx on rounds (room, created_at desc);

create table if not exists votes (
  round_id uuid not null references rounds(id) on delete cascade,
  voter text not null,
  score int not null check (score between 1 and 10),
  primary key (round_id, voter)
);

alter table rounds enable row level security;
alter table votes enable row level security;

drop policy if exists "anyone reads rounds" on rounds;
drop policy if exists "host opens rounds" on rounds;
drop policy if exists "host closes rounds" on rounds;
drop policy if exists "anyone reads votes" on votes;
drop policy if exists "vote while open" on votes;
drop policy if exists "change vote while open" on votes;

create policy "anyone reads rounds" on rounds for select using (true);
create policy "host opens rounds" on rounds for insert with check (true);
create policy "host closes rounds" on rounds for update using (true);

create policy "anyone reads votes" on votes for select using (true);
create policy "vote while open" on votes for insert
  with check (exists (select 1 from rounds r where r.id = round_id and r.status = 'open'));
create policy "change vote while open" on votes for update
  using (exists (select 1 from rounds r where r.id = round_id and r.status = 'open'));
