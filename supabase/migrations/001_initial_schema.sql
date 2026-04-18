-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Students table (linked to Supabase Auth)
create table if not exists public.students (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  date_of_birth date not null,
  email text not null,
  photo_url text,
  is_existing_student boolean default false,
  current_level text check (current_level in ('kids', 'learn_to_swim', 'advanced')),
  created_at timestamptz default now()
);

-- Registrations table
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  camp_month text not null check (camp_month in ('april', 'may')),
  category text not null check (category in ('kids', 'learn_to_swim', 'advanced')),
  time_slot text not null,
  is_existing_student boolean default false,
  fee_paid numeric(10,2) not null,
  classes_completed integer default 0,
  created_at timestamptz default now(),
  unique(student_id, camp_month)
);

-- RLS Policies
alter table public.students enable row level security;
alter table public.registrations enable row level security;

-- Students can read/update their own record
create policy "Students read own profile" on public.students
  for select using (auth.uid() = id);

create policy "Students update own profile" on public.students
  for update using (auth.uid() = id);

create policy "Students insert own profile" on public.students
  for insert with check (auth.uid() = id);

-- Students can read/insert their own registrations
create policy "Students read own registrations" on public.registrations
  for select using (auth.uid() = student_id);

create policy "Students insert own registrations" on public.registrations
  for insert with check (auth.uid() = student_id);

-- Public can read slot counts (for availability display)
create policy "Public read registrations count" on public.registrations
  for select using (true);

-- Storage bucket for student photos
insert into storage.buckets (id, name, public) values ('student-photos', 'student-photos', true)
  on conflict (id) do nothing;

create policy "Anyone can upload student photos" on storage.objects
  for insert with check (bucket_id = 'student-photos');

create policy "Anyone can view student photos" on storage.objects
  for select using (bucket_id = 'student-photos');
