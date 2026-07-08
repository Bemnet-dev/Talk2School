# Database setup

This folder contains the first version of the Talk2School database schema.

## Apply the schema

1. Open your Supabase project.
2. Go to the SQL editor.
3. Paste the contents of init_schema.sql and run it.

## Notes

- The schema is designed around the current backend modules for attendance, grades, calendar, chat, and materials.
- Row Level Security is now included for the main tables so authenticated users can only access data from their school.
- The backend currently uses the Supabase service role key, so these policies are a strong default layer and can be refined later for more granular role-based rules.

## Seed data

Run the SQL in seed_data.sql after the schema to create a demo school and sample users.

## Quick verification

You can confirm the setup with:

```sql
select id, name from public.schools;
select id, school_id, role, full_name from public.users;
```

## Seed from the backend

Update the backend environment file with your new Supabase project URL and service role key first, then run:

```bash
npm run seed:db
```
