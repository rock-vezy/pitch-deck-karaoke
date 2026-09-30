-- Pitch Deck Karaoke voting. Paste into Supabase → SQL Editor → Run.
create table rounds (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  presenter text not null,
  deck_title text not null,
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);
create index rounds_room_idx on rounds (room, created_at desc);

create table votes (
  round_id uuid not null references rounds(id) on delete cascade,
  voter text not null,
  score int not null check (score between 1 and 10),
  primary key (round_id, voter)
);

alter table rounds enable row level security;
alter table votes enable row level security;

create policy "anyone reads rounds" on rounds for select using (true);
create policy "host opens rounds" on rounds for insert with check (true);
create policy "host closes rounds" on rounds for update using (true);

create policy "anyone reads votes" on votes for select using (true);
create policy "vote while open" on votes for insert
  with check (exists (select 1 from rounds r where r.id = round_id and r.status = 'open'));
create policy "change vote while open" on votes for update
  using (exists (select 1 from rounds r where r.id = round_id and r.status = 'open'));
