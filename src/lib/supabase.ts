import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ipsxjhyzhsluuyocwgxg.supabase.co';
const supabaseAnonKey = 'sb_publishable_cYnvGGVbjlbzp-nYhmvWjw_bvG2PuiL';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);