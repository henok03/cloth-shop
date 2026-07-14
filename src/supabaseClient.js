// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

// Replace these with your actual Supabase URL and Anon Key
const supabaseUrl = 'https://opdnudifaxdvoqonwqhe.supabase.co';
const supabaseAnonKey = 'sb_publishable_59XhzY5E_9NX5eI-Nlngvg_DiW2_hoD';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);