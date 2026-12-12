import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hqhuxfhommtkcvulruqr.supabase.co';
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_3TkTIZU_rsbjpVOe3K3x2Q_OaWyw_1-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const GH_PROFILE_TABLE = 'gh_profile_config';
export const GH_PROFILE_ROW_ID = 'main';
export const STORAGE_BUCKET = 'portfolio-media';
export const STORAGE_PREFIX = 'gh-profile';
