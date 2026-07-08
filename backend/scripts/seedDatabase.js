const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing Supabase env vars. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to backend/.env.');
  process.exit(1);
}

if (supabaseUrl.includes('ggervioosynzcfsovdtk')) {
  console.error('The configured Supabase URL still points to the previous project. Update backend/.env with your new Supabase URL and service role key.');
  process.exit(1);
}

console.log(`Using Supabase project: ${supabaseUrl}`);

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function seed() {
  const schoolData = {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Talk2School Demo School',
    address: 'Addis Ababa, Ethiopia',
    phone: '+251911000000',
    email: 'admin@talk2school.com',
    website: 'https://talk2school.com',
  };

  const { error: schoolError } = await supabase.from('schools').upsert(schoolData, { onConflict: 'id' });
  if (schoolError) throw schoolError;

  const users = [
    {
      id: '22222222-2222-2222-2222-222222222222',
      school_id: schoolData.id,
      role: 'school_admin',
      full_name: 'School Admin',
      email: 'admin@talk2school.com',
      phone: '+251911000001',
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      school_id: schoolData.id,
      role: 'teacher',
      full_name: 'Jane Teacher',
      email: 'teacher@talk2school.com',
      phone: '+251911000002',
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      school_id: schoolData.id,
      role: 'parent',
      full_name: 'John Parent',
      email: 'parent@talk2school.com',
      phone: '+251911000003',
    },
    {
      id: '55555555-5555-5555-5555-555555555555',
      school_id: schoolData.id,
      role: 'student',
      full_name: 'Alice Student',
      email: 'student@talk2school.com',
      phone: '+251911000004',
    },
  ];

  const { error: usersError } = await supabase.from('users').upsert(users, { onConflict: 'id' });
  if (usersError) throw usersError;

  const classData = {
    id: '66666666-6666-6666-6666-666666666666',
    school_id: schoolData.id,
    name: 'Grade 10',
    code: 'G10',
  };

  const { error: classError } = await supabase.from('classes').upsert(classData, { onConflict: 'id' });
  if (classError) throw classError;

  const sectionData = {
    id: '77777777-7777-7777-7777-777777777777',
    school_id: schoolData.id,
    class_id: classData.id,
    name: 'Section A',
  };

  const { error: sectionError } = await supabase.from('sections').upsert(sectionData, { onConflict: 'id' });
  if (sectionError) throw sectionError;

  const studentData = {
    id: '88888888-8888-8888-8888-888888888888',
    school_id: schoolData.id,
    class_id: classData.id,
    section_id: sectionData.id,
    admission_no: 'ADM001',
    full_name: 'Alice Student',
    email: 'student@talk2school.com',
    phone: '+251911000004',
  };

  const { error: studentError } = await supabase.from('students').upsert(studentData, { onConflict: 'id' });
  if (studentError) throw studentError;

  const linkData = {
    parent_id: '44444444-4444-4444-4444-444444444444',
    student_id: studentData.id,
    relationship: 'parent',
  };

  const { error: linkError } = await supabase.from('parent_student_links').upsert(linkData, { onConflict: 'parent_id,student_id' });
  if (linkError) throw linkError;

  console.log('Database seeded successfully');
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
