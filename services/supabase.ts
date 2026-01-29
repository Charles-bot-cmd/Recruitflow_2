
import { createClient } from 'https://esm.sh/@supabase/supabase-js@^2.48.1';

/**
 * Supabase Client Initialization
 * To enable real database and auth:
 * 1. Create a project at supabase.com
 * 2. Set SUPABASE_URL and SUPABASE_ANON_KEY in your environment
 */
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;
