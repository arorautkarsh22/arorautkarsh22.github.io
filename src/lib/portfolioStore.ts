import {
  DEFAULT_PORTFOLIO,
  type ExperienceItem,
  type GalleryItem,
  type PortfolioData,
  type ProjectItem,
  type SectionConfig,
  type SkillCategory,
} from '@/data/defaultPortfolio';
import {
  supabase,
  TABLES,
  PROFILE_ROW_ID,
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

function isTableMissingError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

export interface RemoteFetchResult {
  data: PortfolioData | null;
  tableMissing: boolean;
  error: string | null;
}

export async function fetchPortfolioFromSupabase(): Promise<RemoteFetchResult> {
  try {
    const [secRes, profRes, skillRes, expRes, projRes, galRes] = await Promise.all([
      supabase.from(TABLES.sections).select('*').order('sort_order', { ascending: true }),
      supabase.from(TABLES.profile).select('*').eq('id', PROFILE_ROW_ID).maybeSingle(),
      supabase.from(TABLES.skills).select('*').order('sort_order', { ascending: true }),
      supabase.from(TABLES.experiences).select('*').order('sort_order', { ascending: true }),
      supabase.from(TABLES.projects).select('*').order('sort_order', { ascending: true }),
      supabase.from(TABLES.gallery).select('*').order('sort_order', { ascending: true }),
    ]);

    const errors = [
      secRes.error,
      profRes.error,
      skillRes.error,
      expRes.error,
      projRes.error,
      galRes.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      const missing = errors.some((e) => isTableMissingError(e));
      return {
        data: null,
        tableMissing: missing,
        error: errors[0]?.message || 'Failed to fetch from Supabase.',
      };
    }

    const p = profRes.data;
    const loaded: PortfolioData = {
      sections:
        secRes.data && secRes.data.length > 0
          ? secRes.data.map((s) => ({
              id: s.id as SectionConfig['id'],
              title: s.title,
              subtitle: s.subtitle || '',
              sort_order: s.sort_order ?? 0,
              visible: s.visible !== false,
            }))
          : DEFAULT_PORTFOLIO.sections,
      profile: p
        ? {
            name: p.name || DEFAULT_PORTFOLIO.profile.name,
            username: p.username || DEFAULT_PORTFOLIO.profile.username,
            taglines:
              Array.isArray(p.taglines) && p.taglines.length > 0
                ? p.taglines
                : DEFAULT_PORTFOLIO.profile.taglines,
            github: p.github || '',
            linkedin: p.linkedin || '',
            email: p.email || '',
            phone: p.phone || '',
            cvUrl: p.cv_url || '/CV.pdf',
            aboutHeadline: p.about_headline || '',
            aboutBody: p.about_body || '',
            education: {
              degree: p.education_degree || '',
              institution: p.education_institution || '',
              period: p.education_period || '',
            },
          }
        : DEFAULT_PORTFOLIO.profile,
      skills:
        skillRes.data && skillRes.data.length > 0
          ? skillRes.data.map(
              (c): SkillCategory => ({
                id: c.id,
                title: c.title,
                skills: Array.isArray(c.skills) ? c.skills : [],
              })
            )
          : DEFAULT_PORTFOLIO.skills,
      experiences:
        expRes.data && expRes.data.length > 0
          ? expRes.data.map(
              (e): ExperienceItem => ({
                id: e.id,
                role: e.role,
                company: e.company,
                link: e.link || undefined,
                period: e.period || '',
                points: Array.isArray(e.points) ? e.points : [],
                tech: Array.isArray(e.tech) ? e.tech : [],
                certificate: e.certificate || undefined,
              })
            )
          : DEFAULT_PORTFOLIO.experiences,
      projects:
        projRes.data && projRes.data.length > 0
          ? projRes.data.map(
              (pr): ProjectItem => ({
                id: pr.id,
                title: pr.title,
                description: pr.description || '',
                tech: Array.isArray(pr.tech) ? pr.tech : [],
                langDot: pr.lang_dot || 'lang-python',
                langName: pr.lang_name || 'Python',
                github: pr.github || null,
                tags: Array.isArray(pr.tags) ? pr.tags : [],
                inProgress: Boolean(pr.in_progress),
              })
            )
          : DEFAULT_PORTFOLIO.projects,
      gallery:
        galRes.data && galRes.data.length > 0
          ? galRes.data.map(
              (g): GalleryItem => ({
                id: g.id,
                src: g.src,
                caption: g.caption || '',
                alt: g.alt || '',
              })
            )
          : DEFAULT_PORTFOLIO.gallery,
    };

    saveLocalCache(loaded);
    return { data: loaded, tableMissing: false, error: null };
  } catch (err) {
    return {
      data: null,
      tableMissing: false,
      error: err instanceof Error ? err.message : 'Failed to fetch from Supabase.',
    };
  }
}

async function syncTableRows<T extends { id: string }>(
  table: string,
  rows: T[]
): Promise<{ error: { code?: string; message?: string } | null }> {
  const existing = await supabase.from(table).select('id');
  if (existing.error) return { error: existing.error };

  const keepIds = new Set(rows.map((r) => r.id));
  const idsToDelete = (existing.data || [])
    .map((r: { id: string }) => r.id)
    .filter((id) => !keepIds.has(id));

  if (rows.length > 0) {
    const upsertRes = await supabase.from(table).upsert(rows, { onConflict: 'id' });
    if (upsertRes.error) return { error: upsertRes.error };
  }

  if (idsToDelete.length > 0) {
    const delRes = await supabase.from(table).delete().in('id', idsToDelete);
    if (delRes.error) return { error: delRes.error };
  }

  return { error: null };
}

export async function savePortfolioToSupabase(
  data: PortfolioData
): Promise<{ ok: boolean; tableMissing: boolean; error: string | null }> {
  try {
    const now = new Date().toISOString();

    const sectionRows = data.sections.map((s, idx) => ({
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      sort_order: s.sort_order ?? idx + 1,
      visible: s.visible !== false,
      updated_at: now,
    }));

    const profileRow = {
      id: PROFILE_ROW_ID,
      name: data.profile.name,
      username: data.profile.username,
      taglines: data.profile.taglines,
      github: data.profile.github,
      linkedin: data.profile.linkedin,
      email: data.profile.email,
      phone: data.profile.phone,
      cv_url: data.profile.cvUrl,
      about_headline: data.profile.aboutHeadline,
      about_body: data.profile.aboutBody,
      education_degree: data.profile.education.degree,
      education_institution: data.profile.education.institution,
      education_period: data.profile.education.period,
      updated_at: now,
    };

    const skillRows = data.skills.map((c, idx) => ({
      id: c.id,
      title: c.title,
      skills: c.skills,
      sort_order: idx + 1,
      updated_at: now,
    }));

    const experienceRows = data.experiences.map((e, idx) => ({
      id: e.id,
      role: e.role,
      company: e.company,
      link: e.link || null,
      period: e.period,
      points: e.points,
      tech: e.tech,
      certificate: e.certificate || null,
      sort_order: idx + 1,
      updated_at: now,
    }));

    const projectRows = data.projects.map((p, idx) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      tech: p.tech,
      lang_dot: p.langDot,
      lang_name: p.langName,
      github: p.github || null,
      tags: p.tags,
      in_progress: Boolean(p.inProgress),
      sort_order: idx + 1,
      updated_at: now,
    }));

    const galleryRows = data.gallery.map((g, idx) => ({
      id: g.id,
      src: g.src,
      caption: g.caption,
      alt: g.alt || '',
      sort_order: idx + 1,
      updated_at: now,
    }));

    const [secRes, profRes, skillRes, expRes, projRes, galRes] = await Promise.all([
      syncTableRows(TABLES.sections, sectionRows),
      supabase.from(TABLES.profile).upsert(profileRow, { onConflict: 'id' }),
      syncTableRows(TABLES.skills, skillRows),
      syncTableRows(TABLES.experiences, experienceRows),
      syncTableRows(TABLES.projects, projectRows),
      syncTableRows(TABLES.gallery, galleryRows),
    ]);

    const errors = [
      secRes.error,
      profRes.error,
      skillRes.error,
      expRes.error,
      projRes.error,
      galRes.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      const missing = errors.some((e) => isTableMissingError(e));
      return {
        ok: false,
        tableMissing: missing,
        error: errors[0]?.message || 'Failed to save to Supabase.',
      };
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
