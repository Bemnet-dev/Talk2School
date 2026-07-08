-- Initial database schema for Talk2School
-- Apply this in the Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  phone text,
  email text,
  website text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references schools(id) on delete cascade,
  role text not null check (role in ('super_admin','school_admin','teacher','parent','student')),
  full_name text not null,
  email text unique,
  phone text,
  avatar_url text,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  name text not null,
  code text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(school_id, name)
);

create table if not exists sections (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  name text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(school_id, class_id, name)
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  class_id uuid references classes(id) on delete set null,
  section_id uuid references sections(id) on delete set null,
  admission_no text,
  full_name text not null,
  email text,
  phone text,
  date_of_birth date,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(school_id, admission_no)
);

create table if not exists parent_student_links (
  parent_id uuid not null references users(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  relationship text default 'parent',
  created_at timestamptz default now(),
  primary key (parent_id, student_id)
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  section_id uuid not null references sections(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  teacher_id uuid references users(id) on delete set null,
  status text not null check (status in ('present','absent','late','excused')),
  date date not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(school_id, class_id, section_id, student_id, date)
);

create table if not exists grades (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  section_id uuid not null references sections(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  teacher_id uuid references users(id) on delete set null,
  semester int not null check (semester in (1, 2)),
  subjects jsonb not null default '{}'::jsonb,
  average numeric(5,2),
  seenbyparent boolean default false,
  seenat timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(student_id, section_id, semester)
);

create table if not exists calendar (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  title text not null,
  description text,
  start_date timestamptz not null,
  end_date timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  class_id uuid references classes(id) on delete set null,
  section_id uuid references sections(id) on delete set null,
  sender_id uuid not null references users(id) on delete cascade,
  receiver_id uuid not null references users(id) on delete cascade,
  sender_type text not null check (sender_type in ('student','teacher','parent','admin')),
  content text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists materials (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  class_id uuid references classes(id) on delete set null,
  section_id uuid references sections(id) on delete set null,
  uploaded_by uuid references users(id) on delete set null,
  title text not null,
  file_url text not null,
  file_type text,
  size_bytes bigint,
  category text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create or replace function public.current_user_school_id()
returns uuid
language sql
stable
as $$
  select school_id
  from public.users
  where id = auth.uid()
  limit 1;
$$;

alter table public.schools enable row level security;
alter table public.users enable row level security;
alter table public.classes enable row level security;
alter table public.sections enable row level security;
alter table public.students enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.attendance enable row level security;
alter table public.grades enable row level security;
alter table public.calendar enable row level security;
alter table public.chat_messages enable row level security;
alter table public.materials enable row level security;

drop policy if exists "schools_select_own_school" on public.schools;
drop policy if exists "schools_manage_own_school" on public.schools;
drop policy if exists "users_select_own_or_school" on public.users;
drop policy if exists "users_manage_own" on public.users;
drop policy if exists "users_insert_self" on public.users;
drop policy if exists "school_data_select" on public.classes;
drop policy if exists "school_data_manage" on public.classes;
drop policy if exists "school_data_select_sections" on public.sections;
drop policy if exists "school_data_manage_sections" on public.sections;
drop policy if exists "school_data_select_students" on public.students;
drop policy if exists "school_data_manage_students" on public.students;
drop policy if exists "school_data_select_links" on public.parent_student_links;
drop policy if exists "school_data_manage_links" on public.parent_student_links;
drop policy if exists "school_data_select_attendance" on public.attendance;
drop policy if exists "school_data_manage_attendance" on public.attendance;
drop policy if exists "school_data_select_grades" on public.grades;
drop policy if exists "school_data_manage_grades" on public.grades;
drop policy if exists "school_data_select_calendar" on public.calendar;
drop policy if exists "school_data_manage_calendar" on public.calendar;
drop policy if exists "school_data_select_chat" on public.chat_messages;
drop policy if exists "school_data_manage_chat" on public.chat_messages;
drop policy if exists "school_data_select_materials" on public.materials;
drop policy if exists "school_data_manage_materials" on public.materials;

create policy "schools_select_own_school" on public.schools
for select using (
  exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.school_id = schools.id
  )
);

create policy "schools_manage_own_school" on public.schools
for all using (
  exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.school_id = schools.id
      and u.role in ('super_admin', 'school_admin')
  )
) with check (
  exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.school_id = schools.id
      and u.role in ('super_admin', 'school_admin')
  )
);

create policy "users_select_own_or_school" on public.users
for select using (
  id = auth.uid()
  or exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.school_id = users.school_id
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "users_manage_own" on public.users
for update using (id = auth.uid())
with check (id = auth.uid());

create policy "users_insert_self" on public.users
for insert with check (id = auth.uid());

create policy "school_data_select" on public.classes
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage" on public.classes
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_sections" on public.sections
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_sections" on public.sections
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_students" on public.students
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_students" on public.students
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_links" on public.parent_student_links
for select using (
  exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and (
        u.role in ('super_admin', 'school_admin', 'teacher')
        or u.id = parent_student_links.parent_id
      )
  )
);

create policy "school_data_manage_links" on public.parent_student_links
for all using (
  exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_attendance" on public.attendance
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_attendance" on public.attendance
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_grades" on public.grades
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_grades" on public.grades
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_calendar" on public.calendar
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_calendar" on public.calendar
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create policy "school_data_select_chat" on public.chat_messages
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_chat" on public.chat_messages
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher', 'parent', 'student')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher', 'parent', 'student')
  )
);

create policy "school_data_select_materials" on public.materials
for select using (school_id = public.current_user_school_id());

create policy "school_data_manage_materials" on public.materials
for all using (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
) with check (
  school_id = public.current_user_school_id()
  and exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('super_admin', 'school_admin', 'teacher')
  )
);

create index if not exists idx_users_school_id on users(school_id);
create index if not exists idx_students_school_id on students(school_id);
create index if not exists idx_attendance_school_date on attendance(school_id, date);
create index if not exists idx_grades_student_semester on grades(student_id, semester);
create index if not exists idx_calendar_school_start on calendar(school_id, start_date);
create index if not exists idx_chat_messages_school on chat_messages(school_id, created_at);
