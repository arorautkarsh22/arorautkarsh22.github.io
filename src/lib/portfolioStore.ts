import { DEFAULT_PORTFOLIO, type PortfolioData } from '@/data/defaultPortfolio';
import {
  supabase,
  GH_PROFILE_TABLE,
  GH_PROFILE_ROW_ID,
  STORAGE_BUCKET,
  STORAGE_PREFIX,
} from '@/lib/supabase';

const DATA_STORAGE_KEY = 'gh_portfolio_admin_data_v1';

export interface AdminUser {
  id: string;
  email: string;
}

export function normalizePortfolioData(parsed?: Partial<PortfolioData> | null): PortfolioData {
  if (!parsed) return DEFAULT_PORTFOLIO;
  return {
    sections:
      Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections
        : DEFAULT_PORTFOLIO.sections,
    profile: parsed.profile
      ? { ...DEFAULT_PORTFOLIO.profile, ...parsed.profile }
      : DEFAULT_PORTFOLIO.profile,
    skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PORTFOLIO.skills,
    experiences: Array.isArray(parsed.experiences)
      ? parsed.experiences
      : DEFAULT_PORTFOLIO.experiences,
    projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PORTFOLIO.projects,
    gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_PORTFOLIO.gallery,
  };
}

export function loadLocalCache(): PortfolioData {
  if (typeof window === 'undefined') return DEFAULT_PORTFOLIO;
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO;
    return normalizePortfolioData(JSON.parse(raw) as Partial<PortfolioData>);
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

export function saveLocalCache(data: PortfolioData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalCache(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(DATA_STORAGE_KEY);
}

export interface RemoteFetchResult {
  data: PortfolioData | null;
  tableMissing: boolean;
  error: string | null;
}

export async function fetchPortfolioFromSupabase(): Promise<RemoteFetchResult> {
  try {
    const { data, error } = await supabase
      .from(GH_PROFILE_TABLE)
      .select('data')
      .eq('id', GH_PROFILE_ROW_ID)
      .maybeSingle();

    if (error) {
      const msg = error.message || '';
      const tableMissing =
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        msg.toLowerCase().includes('does not exist') ||
        msg.toLowerCase().includes('schema cache');
      return { data: null, tableMissing, error: msg };
    }

    if (!data?.data) {
      return { data: null, tableMissing: false, error: null };
    }

    const normalized = normalizePortfolioData(data.data as Partial<PortfolioData>);
    saveLocalCache(normalized);
    return { data: normalized, tableMissing: false, error: null };
  } catch (err) {
    return {
      data: null,
      tableMissing: false,
      error: err instanceof Error ? err.message : 'Failed to fetch from Supabase.',
    };
  }
}

export async function savePortfolioToSupabase(
  data: PortfolioData
): Promise<{ ok: boolean; tableMissing: boolean; error: string | null }> {
  try {
    const { error } = await supabase.from(GH_PROFILE_TABLE).upsert(
      {
        id: GH_PROFILE_ROW_ID,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      const msg = error.message || '';
      const tableMissing =
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        msg.toLowerCase().includes('does not exist') ||
        msg.toLowerCase().includes('schema cache');
      return { ok: false, tableMissing, error: msg };
    }

    return { ok: true, tableMissing: false, error: null };
  } catch (err) {
    return {
      ok: false,
      tableMissing: false,
      error: err instanceof Error ? err.message : 'Failed to save to Supabase.',
    };
  }
}

export async function uploadGalleryImage(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const filePath = `${STORAGE_PREFIX}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

export function exportPortfolioJson(data: PortfolioData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `portfolio-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function logoutAdmin(): Promise<void> {
  await supabase.auth.signOut();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-');
}
