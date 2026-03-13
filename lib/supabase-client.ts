import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// This prevents the whole app from exploding if the keys are missing for a second
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("⚠️ Supabase keys are missing! Check your .env.local file.");
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder'
);