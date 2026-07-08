-- Seed data for a sample school and users
-- Use this after the schema is applied.

insert into public.schools (id, name, address, phone, email, website)
values (
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Talk2School Demo School',
  'Addis Ababa, Ethiopia',
  '+251911000000',
  'admin@talk2school.com',
  'https://talk2school.com'
)
on conflict (id) do nothing;

insert into public.users (id, school_id, role, full_name, email, phone)
values
  ('22222222-2222-2222-2222-222222222222'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'school_admin', 'School Admin', 'admin@talk2school.com', '+251911000001'),
  ('33333333-3333-3333-3333-333333333333'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'teacher', 'Jane Teacher', 'teacher@talk2school.com', '+251911000002'),
  ('44444444-4444-4444-4444-444444444444'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'parent', 'John Parent', 'parent@talk2school.com', '+251911000003'),
  ('55555555-5555-5555-5555-555555555555'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'student', 'Alice Student', 'student@talk2school.com', '+251911000004')
on conflict (id) do nothing;

insert into public.classes (id, school_id, name, code)
values (
  '66666666-6666-6666-6666-666666666666'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Grade 10',
  'G10'
)
on conflict (id) do nothing;

insert into public.sections (id, school_id, class_id, name)
values (
  '77777777-7777-7777-7777-777777777777'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  '66666666-6666-6666-6666-666666666666'::uuid,
  'Section A'
)
on conflict (id) do nothing;

insert into public.students (id, school_id, class_id, section_id, admission_no, full_name, email, phone)
values (
  '88888888-8888-8888-8888-888888888888'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  '66666666-6666-6666-6666-666666666666'::uuid,
  '77777777-7777-7777-7777-777777777777'::uuid,
  'ADM001',
  'Alice Student',
  'student@talk2school.com',
  '+251911000004'
)
on conflict (id) do nothing;

insert into public.parent_student_links (parent_id, student_id, relationship)
values (
  '44444444-4444-4444-4444-444444444444'::uuid,
  '88888888-8888-8888-8888-888888888888'::uuid,
  'parent'
)
on conflict do nothing;
