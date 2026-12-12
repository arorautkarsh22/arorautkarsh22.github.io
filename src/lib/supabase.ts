import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hqhuxfhommtkcvulruqr.supabase.co';
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_3TkTIZU_rsbjpVOe3K3x2Q_OaWyw_1-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const TABLES = {
  sections: 'gh_sections',
  profile: 'gh_profile',
  skills: 'gh_skill_categories',
  experiences: 'gh_experiences',
  projects: 'gh_projects',
  gallery: 'gh_gallery',
} as const;

export const PROFILE_ROW_ID = 'main';
export const STORAGE_BUCKET = 'portfolio-media';
export const STORAGE_PREFIX = 'gh-profile';
