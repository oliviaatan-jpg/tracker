-- Run this in Supabase: Project > SQL Editor > New query

create table video_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client text,
  type text,
  status text not null default 'Pending',
  due date,
  notes text,
  created_at timestamptz default now()
);

-- Enable Row Level Security, then allow full public access (no login).
-- This is intentional per your requirement: anyone with the link can view and edit.
alter table video_projects enable row level security;

create policy "Public can read" on video_projects
  for select using (true);

create policy "Public can insert" on video_projects
  for insert with check (true);

create policy "Public can update" on video_projects
  for update using (true);

create policy "Public can delete" on video_projects
  for delete using (true);

-- Enable realtime so everyone's view updates live without refreshing
alter publication supabase_realtime add table video_projects;

-- Seed with your current three CNPF projects
insert into video_projects (title, client, type, status, notes) values
  ('Dublin brand film — The Order', 'CNPF', 'Brand film', 'Brief', 'Two-part cinematic short, CHN-DUB shipment. Part 1 storyboard pending.'),
  ('Freaky Friday — Julie episode', 'CNPF', 'Interview series', 'Generating / Editing', 'Cut sheet drafted, targeting ~60s and 4min versions.'),
  ('SME partner testimonial video', 'CNPF', 'Testimonial', 'Review', 'CIMB, Revolut, WorldFirst, Gowid, PhotonPay — four cuts.');
