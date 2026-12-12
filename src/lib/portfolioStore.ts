import { DEFAULT_PORTFOLIO, type PortfolioData } from '@/data/defaultPortfolio';

const DATA_STORAGE_KEY = 'gh_portfolio_admin_data_v1';
const AUTH_CONFIG_KEY = 'gh_portfolio_admin_auth_v1';
const SESSION_KEY = 'gh_portfolio_admin_session_v1';

export interface AdminUser {
  email: string;
  mode: 'local' | 'supabase';
}

interface StoredAuthConfig {
  email: string;
  passwordHash: string;
  createdAt: string;
}

export function loadPortfolioData(): PortfolioData {
  if (typeof window === 'undefined') return DEFAULT_PORTFOLIO;
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      sections: Array.isArray(parsed.sections) && parsed.sections.length > 0 ? parsed.sections : DEFAULT_PORTFOLIO.sections,
      profile: parsed.profile ? { ...DEFAULT_PORTFOLIO.profile, ...parsed.profile } : DEFAULT_PORTFOLIO.profile,
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PORTFOLIO.skills,
      experiences: Array.isArray(parsed.experiences) ? parsed.experiences : DEFAULT_PORTFOLIO.experiences,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PORTFOLIO.projects,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_PORTFOLIO.gallery,
    };
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

export function savePortfolioData(data: PortfolioData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
}

export function resetPortfolioData(): PortfolioData {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(DATA_STORAGE_KEY);
  }
  return DEFAULT_PORTFOLIO;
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

export async function hashPassphrase(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback simple hash if Web Crypto is unavailable (non-HTTPS localhost edge case)
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export function hasLocalAdminAccount(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(localStorage.getItem(AUTH_CONFIG_KEY));
}

export async function setupLocalAdmin(email: string, password: string): Promise<AdminUser> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password || password.length < 6) {
    throw new Error('Please enter a valid email and a password of at least 6 characters.');
  }
  const passwordHash = await hashPassphrase(password);
  const cfg: StoredAuthConfig = {
    email: cleanEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(AUTH_CONFIG_KEY, JSON.stringify(cfg));
  const user: AdminUser = { email: cleanEmail, mode: 'local' };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function loginLocalAdmin(email: string, password: string): Promise<AdminUser> {
  const raw = localStorage.getItem(AUTH_CONFIG_KEY);
  if (!raw) {
    throw new Error('No local admin account configured yet.');
  }
  const cfg = JSON.parse(raw) as StoredAuthConfig;
  const candidateHash = await hashPassphrase(password);
  if (cfg.email !== email.trim().toLowerCase() || cfg.passwordHash !== candidateHash) {
    throw new Error('Invalid email or password. Please check your credentials.');
  }
  const user: AdminUser = { email: cfg.email, mode: 'local' };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function getActiveAdminSession(): AdminUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function logoutAdmin(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(SESSION_KEY);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-');
}
