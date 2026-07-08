import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ggervioosynzcfsovdtk.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnZXJ2aW9vc3luemNmc292ZHRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk1NTM0NjgsImV4cCI6MjA2NTEyOTQ2OH0.aiMVQiphWmYNeCHNAnNj8lZeSIYj1qBbIQq7v6asDVE";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
