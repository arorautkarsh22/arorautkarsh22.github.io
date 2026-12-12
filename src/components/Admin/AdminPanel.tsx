'use client';

import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  LogOut,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Layers,
  User,
  Briefcase,
  FolderGit2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
  UploadCloud,
} from 'lucide-react';
import { usePortfolio } from '@/components/PortfolioProvider';
import {
  LANG_OPTIONS,
  type ExperienceItem,
  type GalleryItem,
  type PortfolioData,
  type ProjectItem,
  type SectionConfig,
} from '@/data/defaultPortfolio';
import {
  exportPortfolioJson,
  logoutAdmin,
  slugify,
  uploadGalleryImage,
  type AdminUser,
} from '@/lib/portfolioStore';
import AdminMediaViewer from './AdminMediaViewer';

interface AdminPanelProps {
  user: AdminUser;
  onBackToSite: () => void;
  onLogout: () => void;
}

type TabKey = 'sections' | 'profile' | 'experience' | 'projects' | 'gallery';

const inputCls =
  'w-full px-3.5 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#c9d1d9] text-sm placeholder:text-[#6e7681] focus:outline-none focus:border-[#58a6ff] focus:ring-2 focus:ring-[rgba(88,166,255,0.2)] transition-all';
const labelCls = 'block text-xs font-medium text-[#8b949e] uppercase tracking-wider mb-1.5';

export default function AdminPanel({ user, onBackToSite, onLogout }: AdminPanelProps) {
  const { data, updateData, resetAll, syncStatus, syncError, tableMissing, refreshFromCloud } =
    usePortfolio();
  const [activeTab, setActiveTab] = useState<TabKey>('sections');
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'error' } | null>(
    null
  );
  const importInputRef = useRef<HTMLInputElement>(null);

  // --- SECTIONS EDIT STATE ---
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSecTitle, setEditSecTitle] = useState('');
  const [editSecSubtitle, setEditSecSubtitle] = useState('');

  // --- PROFILE / SKILLS STATE ---
  const [profileDraft, setProfileDraft] = useState(data.profile);
  const [taglineInput, setTaglineInput] = useState(data.profile.taglines.join(', '));
  const [showAddSkillCat, setShowAddSkillCat] = useState(false);
  const [newSkillCatTitle, setNewSkillCatTitle] = useState('');
  const [newSkillInputs, setNewSkillInputs] = useState<Record<string, string>>({});

  // --- EXPERIENCE STATE ---
  const [showExpForm, setShowExpForm] = useState(false);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expLink, setExpLink] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expPoints, setExpPoints] = useState('');
  const [expTech, setExpTech] = useState('');
  const [expCert, setExpCert] = useState('');

  // --- PROJECTS STATE ---
  const [showProjForm, setShowProjForm] = useState(false);
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projLang, setProjLang] = useState(LANG_OPTIONS[0].name);
  const [projGithub, setProjGithub] = useState('');
  const [projTags, setProjTags] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projInProgress, setProjInProgress] = useState(false);

  // --- GALLERY STATE ---
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [galSrc, setGalSrc] = useState('');
  const [galAlt, setGalAlt] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galPreview, setGalPreview] = useState<string | null>(null);
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [editGalCaption, setEditGalCaption] = useState('');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const showNotify = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type });
    window.setTimeout(() => setNotification(null), 5000);
  };

  // Keep profile form synced when remote Supabase data finishes loading
  useEffect(() => {
    setProfileDraft(data.profile);
    setTaglineInput(data.profile.taglines.join(', '));
  }, [data.profile]);

  const commitChange = async (
    updater: PortfolioData | ((prev: PortfolioData) => PortfolioData),
    successMsg: string
  ) => {
    const res = await updateData(updater);
    if (res.ok) {
      showNotify(successMsg, 'success');
    } else {
      showNotify(`Save failed: ${res.error || 'Could not sync to Supabase.'}`, 'error');
    }
  };

  const handleSignOut = async () => {
    await logoutAdmin();
    onLogout();
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioData;
        if (!parsed.profile || !Array.isArray(parsed.projects) || !Array.isArray(parsed.experiences)) {
          throw new Error('Invalid portfolio JSON structure.');
        }
        void commitChange(parsed, 'Portfolio data imported and synced to Supabase!');
        setProfileDraft(parsed.profile);
        setTaglineInput(parsed.profile.taglines.join(', '));
      } catch (err) {
        showNotify(err instanceof Error ? err.message : 'Failed to import JSON', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all portfolio content back to the built-in defaults?')) return;
    const res = await resetAll();
    if (res.ok) {
      showNotify('Portfolio reset to default content in Supabase.');
    } else {
      showNotify(`Reset failed in Supabase: ${res.error || 'Unknown error'}`, 'error');
    }
  };

  // --- SECTION HANDLERS ---
  const toggleSectionVisibility = (sec: SectionConfig) => {
    void commitChange(
      (prev) => ({
        ...prev,
        sections: prev.sections.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s)),
      }),
      `Section "${sec.title}" is now ${!sec.visible ? 'visible' : 'hidden'}.`
    );
  };

  const moveSection = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= data.sections.length) return;
    const next = [...data.sections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    const reordered = next.map((s, i) => ({ ...s, sort_order: i + 1 }));
    void commitChange((prev) => ({ ...prev, sections: reordered }), `Moved "${moved.title}" ${dir}.`);
  };

  const saveSectionEdit = (id: string) => {
    if (!editSecTitle.trim()) return;
    void commitChange(
      (prev) => ({
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === id ? { ...s, title: editSecTitle.trim(), subtitle: editSecSubtitle.trim() } : s
        ),
      }),
      'Section updated in Supabase!'
    );
    setEditingSectionId(null);
  };

  // --- PROFILE / SKILLS HANDLERS ---
  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const taglines = taglineInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    void commitChange(
      (prev) => ({
        ...prev,
        profile: {
          ...profileDraft,
          taglines: taglines.length > 0 ? taglines : prev.profile.taglines,
        },
      }),
      'Profile and About content saved to Supabase!'
    );
  };

  const addSkillCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillCatTitle.trim()) return;
    void commitChange(
      (prev) => ({
        ...prev,
        skills: [
          ...prev.skills,
          { id: slugify(newSkillCatTitle) + '-' + Date.now(), title: newSkillCatTitle.trim(), skills: [] },
        ],
      }),
      'Skill category saved to Supabase!'
    );
    setNewSkillCatTitle('');
    setShowAddSkillCat(false);
  };

  const deleteSkillCategory = (id: string, title: string) => {
    if (!window.confirm(`Remove skill category "${title}"?`)) return;
    void commitChange(
      (prev) => ({ ...prev, skills: prev.skills.filter((c) => c.id !== id) }),
      `Removed "${title}" from Supabase.`
    );
  };

  const addSkillToCategory = (catId: string) => {
    const val = (newSkillInputs[catId] || '').trim();
    if (!val) return;
    void commitChange(
      (prev) => ({
        ...prev,
        skills: prev.skills.map((c) =>
          c.id === catId && !c.skills.includes(val) ? { ...c, skills: [...c.skills, val] } : c
        ),
      }),
      `Added skill "${val}".`
    );
    setNewSkillInputs((prev) => ({ ...prev, [catId]: '' }));
  };

  const removeSkillFromCategory = (catId: string, skill: string) => {
    void commitChange(
      (prev) => ({
        ...prev,
        skills: prev.skills.map((c) =>
          c.id === catId ? { ...c, skills: c.skills.filter((s) => s !== skill) } : c
        ),
      }),
      `Removed skill "${skill}".`
    );
  };

  // --- EXPERIENCE HANDLERS ---
  const resetExpForm = () => {
    setEditingExpId(null);
    setExpRole('');
    setExpCompany('');
    setExpLink('');
    setExpPeriod('');
    setExpPoints('');
    setExpTech('');
    setExpCert('');
    setShowExpForm(false);
  };

  const startEditExp = (exp: ExperienceItem) => {
    setEditingExpId(exp.id);
    setExpRole(exp.role);
    setExpCompany(exp.company);
    setExpLink(exp.link || '');
    setExpPeriod(exp.period);
    setExpPoints(exp.points.join('\n'));
    setExpTech(exp.tech.join(', '));
    setExpCert(exp.certificate || '');
    setShowExpForm(true);
  };

  const saveExperience = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expRole.trim() || !expCompany.trim()) return;
    const item: ExperienceItem = {
      id: editingExpId || `exp-${Date.now()}`,
      role: expRole.trim(),
      company: expCompany.trim(),
      link: expLink.trim() || undefined,
      period: expPeriod.trim(),
      points: expPoints
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean),
      tech: expTech
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      certificate: expCert.trim() || undefined,
    };

    void commitChange(
      (prev) => ({
        ...prev,
        experiences: editingExpId
          ? prev.experiences.map((ex) => (ex.id === editingExpId ? item : ex))
          : [item, ...prev.experiences],
      }),
      editingExpId ? 'Experience updated in Supabase!' : 'Experience added to Supabase!'
    );
    resetExpForm();
  };

  const deleteExperience = (exp: ExperienceItem) => {
    if (!window.confirm(`Remove "${exp.role} at ${exp.company}"?`)) return;
    void commitChange(
      (prev) => ({
        ...prev,
        experiences: prev.experiences.filter((ex) => ex.id !== exp.id),
      }),
      'Experience removed from Supabase.'
    );
  };

  const moveExperience = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= data.experiences.length) return;
    const next = [...data.experiences];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    void commitChange((prev) => ({ ...prev, experiences: next }), 'Experience order saved.');
  };

  // --- PROJECT HANDLERS ---
  const resetProjForm = () => {
    setEditingProjId(null);
    setProjTitle('');
    setProjDesc('');
    setProjLang(LANG_OPTIONS[0].name);
    setProjGithub('');
    setProjTags('');
    setProjTech('');
    setProjInProgress(false);
    setShowProjForm(false);
  };

  const startEditProj = (proj: ProjectItem) => {
    setEditingProjId(proj.id);
    setProjTitle(proj.title);
    setProjDesc(proj.description);
    setProjLang(proj.langName);
    setProjGithub(proj.github || '');
    setProjTags(proj.tags.join(', '));
    setProjTech(proj.tech.join(', '));
    setProjInProgress(Boolean(proj.inProgress));
    setShowProjForm(true);
  };

  const saveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projDesc.trim()) return;
    const langObj = LANG_OPTIONS.find((l) => l.name === projLang) || LANG_OPTIONS[0];
    const item: ProjectItem = {
      id: editingProjId || `proj-${Date.now()}`,
      title: projTitle.trim(),
      description: projDesc.trim(),
      langName: langObj.name,
      langDot: langObj.dot,
      github: projGithub.trim() || null,
      tags: projTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      tech: projTech
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      inProgress: projInProgress,
    };

    void commitChange(
      (prev) => ({
        ...prev,
        projects: editingProjId
          ? prev.projects.map((p) => (p.id === editingProjId ? item : p))
          : [item, ...prev.projects],
      }),
      editingProjId ? 'Project updated in Supabase!' : 'Project added to Supabase!'
    );
    resetProjForm();
  };

  const deleteProject = (proj: ProjectItem) => {
    if (!window.confirm(`Remove project "${proj.title}"?`)) return;
    void commitChange(
      (prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== proj.id) }),
      'Project removed from Supabase.'
    );
  };

  const moveProject = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= data.projects.length) return;
    const next = [...data.projects];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    void commitChange((prev) => ({ ...prev, projects: next }), 'Project order saved.');
  };

  // --- GALLERY HANDLERS ---
  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!galAlt) setGalAlt(file.name.replace(/\.[^.]+$/, ''));

    // Show immediate local preview
    const reader = new FileReader();
    reader.onload = () => setGalPreview(String(reader.result));
    reader.readAsDataURL(file);

    try {
      const publicUrl = await uploadGalleryImage(file);
      setGalSrc(publicUrl);
      setGalPreview(publicUrl);
      showNotify('Image uploaded to Supabase Storage!');
    } catch (err) {
      // Fallback to data URL so user isn't blocked if storage fails
      const fallbackReader = new FileReader();
      fallbackReader.onload = () => {
        const dataUrl = String(fallbackReader.result);
        setGalSrc(dataUrl);
        setGalPreview(dataUrl);
      };
      fallbackReader.readAsDataURL(file);
      showNotify(
        err instanceof Error
          ? `Storage upload failed (${err.message}); using local preview URL.`
          : 'Storage upload failed; using local preview URL.',
        'error'
      );
    }
  };

  const addGalleryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galSrc.trim()) {
      showNotify('Please provide an image URL or upload an image file.', 'error');
      return;
    }
    const newItem: GalleryItem = {
      id: `gal-${Date.now()}`,
      src: galSrc.trim(),
      alt: galAlt.trim() || 'Gallery image',
      caption: galCaption.trim(),
    };
    void commitChange(
      (prev) => ({ ...prev, gallery: [newItem, ...prev.gallery] }),
      'Image saved to gallery in Supabase!'
    );
    setGalSrc('');
    setGalAlt('');
    setGalCaption('');
    setGalPreview(null);
    setShowGalleryForm(false);
  };

  const saveGalleryCaption = (id: string) => {
    void commitChange(
      (prev) => ({
        ...prev,
        gallery: prev.gallery.map((g) => (g.id === id ? { ...g, caption: editGalCaption.trim() } : g)),
      }),
      'Caption updated in Supabase!'
    );
    setEditingGalId(null);
  };

  const deleteGalleryItem = (item: GalleryItem) => {
    if (!window.confirm(`Remove "${item.alt || 'this image'}" from the gallery?`)) return;
    void commitChange(
      (prev) => ({ ...prev, gallery: prev.gallery.filter((g) => g.id !== item.id) }),
      'Gallery item removed from Supabase.'
    );
  };

  const moveGalleryItem = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= data.gallery.length) return;
    const next = [...data.gallery];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    void commitChange((prev) => ({ ...prev, gallery: next }), 'Gallery order saved.');
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'sections', label: 'Sections', icon: <Layers size={15} />, count: data.sections.length },
    { key: 'profile', label: 'Profile & Skills', icon: <User size={15} /> },
    { key: 'experience', label: 'Experience', icon: <Briefcase size={15} />, count: data.experiences.length },
    { key: 'projects', label: 'Projects', icon: <FolderGit2 size={15} />, count: data.projects.length },
    { key: 'gallery', label: 'Gallery', icon: <ImageIcon size={15} />, count: data.gallery.length },
  ];

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 bg-[#0d1117]/85 backdrop-blur-xl border-b border-[#30363d]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-white text-xs transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Portfolio</span>
          </button>

          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#58a6ff]" />
            <span className="font-semibold text-sm sm:text-base text-white">Portfolio Studio</span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[rgba(88,166,255,0.15)] text-[#58a6ff] border border-[rgba(88,166,255,0.3)]">
              ADMIN
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              exportPortfolioJson(data);
              showNotify('Exported portfolio JSON backup.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-[#c9d1d9] text-xs transition-colors cursor-pointer"
            title="Export JSON backup"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-[#c9d1d9] text-xs transition-colors cursor-pointer"
            title="Import JSON backup"
          >
            <Upload size={13} />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={async () => {
              await refreshFromCloud();
              showNotify('Synced latest data from Supabase.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-[#c9d1d9] text-xs transition-colors cursor-pointer"
            title="Refresh from Supabase"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-white text-xs transition-colors cursor-pointer"
            title="Reset to default content"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <span className="hidden md:inline text-xs text-[#6e7681] font-mono pl-1">
            {user.email}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgba(248,81,73,0.1)] hover:bg-[rgba(248,81,73,0.2)] border border-[rgba(248,81,73,0.25)] text-[#f87171] text-xs transition-colors cursor-pointer"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 mt-8">
        {/* Supabase Sync Status Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 mb-6 rounded-lg text-xs border ${
            tableMissing
              ? 'bg-[rgba(210,153,34,0.1)] border-[rgba(210,153,34,0.35)] text-[#e3b341]'
              : syncStatus === 'error'
              ? 'bg-[rgba(248,81,73,0.1)] border-[rgba(248,81,73,0.3)] text-[#f87171]'
              : syncStatus === 'saved'
              ? 'bg-[rgba(46,160,67,0.1)] border-[rgba(46,160,67,0.3)] text-[#4ade80]'
              : 'bg-[rgba(88,166,255,0.06)] border-[rgba(88,166,255,0.18)] text-[#8b949e]'
          }`}
        >
          {tableMissing ? (
            <span>
              <strong>One-time setup needed:</strong> Run{' '}
              <code className="text-white">supabase/github_profile_schema.sql</code> in your
              Portfolio Supabase SQL Editor to enable cloud sync. Changes are cached locally in the
              meantime.
            </span>
          ) : syncStatus === 'syncing' ? (
            <span>
              <strong className="text-[#58a6ff]">Supabase Cloud:</strong> Syncing changes...
            </span>
          ) : syncStatus === 'saved' ? (
            <span>
              <strong>Supabase Cloud:</strong> Saved &amp; synced to shared database.
            </span>
          ) : syncStatus === 'error' ? (
            <span>
              <strong>Supabase Sync Error:</strong> {syncError || 'Could not sync changes.'}
            </span>
          ) : (
            <span>
              <strong className="text-[#58a6ff]">Supabase Connected:</strong> Syncing all sections,
              profile, skills, experience, projects &amp; gallery with shared database (
              <code className="text-[#c9d1d9]">gh_*</code> tables).
            </span>
          )}
        </div>

        {/* Toast Banner */}
        {notification && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-lg mb-6 text-sm border ${
              notification.type === 'success'
                ? 'bg-[rgba(46,160,67,0.12)] border-[rgba(46,160,67,0.3)] text-[#4ade80]'
                : 'bg-[rgba(248,81,73,0.12)] border-[rgba(248,81,73,0.3)] text-[#f87171]'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{notification.msg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-[#30363d]">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'bg-[rgba(88,166,255,0.12)] text-[#58a6ff] border-[rgba(88,166,255,0.3)]'
                    : 'bg-transparent text-[#8b949e] border-transparent hover:text-white hover:bg-[#161b22]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.2 rounded-full ${
                      active ? 'bg-[rgba(88,166,255,0.2)] text-[#58a6ff]' : 'bg-[#21262d] text-[#8b949e]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ================= SECTIONS TAB ================= */}
        {activeTab === 'sections' && (
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-white mb-1">Manage Sections</h2>
              <p className="text-sm text-[#8b949e]">
                Reorder portfolio sections, toggle visibility, or customize titles and subtitles.
              </p>
            </div>

            <div className="space-y-3">
              {data.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className={`p-5 rounded-xl bg-[#161b22] border border-[#30363d] transition-opacity ${
                    sec.visible ? '' : 'opacity-60'
                  }`}
                >
                  {editingSectionId === sec.id ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Title</label>
                          <input
                            type="text"
                            value={editSecTitle}
                            onChange={(e) => setEditSecTitle(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <input
                            type="text"
                            value={editSecSubtitle}
                            onChange={(e) => setEditSecSubtitle(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveSectionEdit(sec.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#58a6ff] text-[#0d1117] font-semibold text-xs cursor-pointer"
                        >
                          <Check size={14} /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSectionId(null)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#21262d] text-[#c9d1d9] text-xs cursor-pointer"
                        >
                          <X size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5 mb-1">
                          <span className="text-xs font-mono text-[#6e7681]">#{idx + 1}</span>
                          <h3 className="text-base font-semibold text-white">{sec.title}</h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d]">
                            {sec.id}
                          </span>
                          {!sec.visible && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[rgba(248,81,73,0.12)] text-[#f87171] border border-[rgba(248,81,73,0.25)]">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#8b949e]">{sec.subtitle}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 'up')}
                          disabled={idx === 0}
                          className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ChevronUp size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 'down')}
                          disabled={idx === data.sections.length - 1}
                          className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ChevronDown size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSectionVisibility(sec)}
                          className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-[#58a6ff] cursor-pointer"
                          title={sec.visible ? 'Hide section' : 'Show section'}
                        >
                          {sec.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSectionId(sec.id);
                            setEditSecTitle(sec.title);
                            setEditSecSubtitle(sec.subtitle);
                          }}
                          className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white cursor-pointer"
                          title="Edit section"
                        >
                          <Edit2 size={15} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= PROFILE & SKILLS TAB ================= */}
        {activeTab === 'profile' && (
          <section className="space-y-8">
            <form
              onSubmit={saveProfile}
              className="p-6 rounded-xl bg-[#161b22] border border-[#30363d] space-y-5"
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-white">Hero & About</h2>
                  <p className="text-xs text-[#8b949e] mt-0.5">
                    Update your identity, social links, bio, and education details.
                  </p>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
                >
                  <Check size={15} /> Save Profile
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Username / Handle</label>
                  <input
                    type="text"
                    value={profileDraft.username}
                    onChange={(e) => setProfileDraft({ ...profileDraft, username: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Taglines (comma-separated)</label>
                <input
                  type="text"
                  value={taglineInput}
                  onChange={(e) => setTaglineInput(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>GitHub URL</label>
                  <input
                    type="url"
                    value={profileDraft.github}
                    onChange={(e) => setProfileDraft({ ...profileDraft, github: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>LinkedIn URL</label>
                  <input
                    type="url"
                    value={profileDraft.linkedin}
                    onChange={(e) => setProfileDraft({ ...profileDraft, linkedin: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email</label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Phone</label>
                  <input
                    type="text"
                    value={profileDraft.phone}
                    onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>CV Path / URL</label>
                <input
                  type="text"
                  value={profileDraft.cvUrl}
                  onChange={(e) => setProfileDraft({ ...profileDraft, cvUrl: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>About Headline</label>
                <input
                  type="text"
                  value={profileDraft.aboutHeadline}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, aboutHeadline: e.target.value })
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>About Body</label>
                <textarea
                  rows={4}
                  value={profileDraft.aboutBody}
                  onChange={(e) => setProfileDraft({ ...profileDraft, aboutBody: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="pt-2 border-t border-[#30363d]">
                <h3 className="text-xs font-mono text-[#58a6ff] uppercase tracking-widest mb-3">
                  Education
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Degree</label>
                    <input
                      type="text"
                      value={profileDraft.education.degree}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          education: { ...profileDraft.education, degree: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Period</label>
                    <input
                      type="text"
                      value={profileDraft.education.period}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          education: { ...profileDraft.education, period: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className={labelCls}>Institution</label>
                    <input
                      type="text"
                      value={profileDraft.education.institution}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          education: { ...profileDraft.education, institution: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            </form>

            {/* Skills Management */}
            <div>
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Skills Categories</h2>
                  <p className="text-xs text-[#8b949e] mt-0.5">
                    Add or remove skill pills across categories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddSkillCat((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
                >
                  <Plus size={15} /> Add Category
                </button>
              </div>

              {showAddSkillCat && (
                <form
                  onSubmit={addSkillCategory}
                  className="flex flex-wrap items-end gap-3 p-4 mb-4 rounded-xl bg-[#161b22] border border-[rgba(88,166,255,0.3)]"
                >
                  <div className="flex-1 min-w-[200px]">
                    <label className={labelCls}>Category Name</label>
                    <input
                      type="text"
                      value={newSkillCatTitle}
                      onChange={(e) => setNewSkillCatTitle(e.target.value)}
                      placeholder="e.g. Cloud & DevOps"
                      className={inputCls}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-lg bg-[#58a6ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
                  >
                    Create
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.skills.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-5 rounded-xl bg-[#161b22] border border-[#30363d] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-mono text-[#58a6ff] uppercase tracking-widest">
                        {cat.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => deleteSkillCategory(cat.id, cat.title)}
                        className="text-[#8b949e] hover:text-[#f87171] p-1 cursor-pointer"
                        title="Delete category"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#21262d] border border-[#30363d] text-xs text-[#c9d1d9]"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkillFromCategory(cat.id, skill)}
                            className="text-[#6e7681] hover:text-[#f87171] cursor-pointer"
                            aria-label={`Remove ${skill}`}
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={newSkillInputs[cat.id] || ''}
                        onChange={(e) =>
                          setNewSkillInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkillToCategory(cat.id);
                          }
                        }}
                        placeholder="Add skill..."
                        className="flex-1 px-3 py-1.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-xs text-[#c9d1d9] focus:outline-none focus:border-[#58a6ff]"
                      />
                      <button
                        type="button"
                        onClick={() => addSkillToCategory(cat.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-xs text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= EXPERIENCE TAB ================= */}
        {activeTab === 'experience' && (
          <section>
            <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-white mb-1">Experience</h2>
                <p className="text-sm text-[#8b949e]">
                  Manage work history, internships, bullet points, and certificates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetExpForm();
                  setShowExpForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
              >
                <Plus size={15} /> Add Experience
              </button>
            </div>

            {showExpForm && (
              <form
                onSubmit={saveExperience}
                className="p-6 mb-6 rounded-xl bg-[#161b22] border border-[rgba(88,166,255,0.35)] space-y-4"
              >
                <h3 className="font-semibold text-white">
                  {editingExpId ? 'Edit Experience' : 'Add Experience'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Role *</label>
                    <input
                      type="text"
                      value={expRole}
                      onChange={(e) => setExpRole(e.target.value)}
                      required
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Company *</label>
                    <input
                      type="text"
                      value={expCompany}
                      onChange={(e) => setExpCompany(e.target.value)}
                      required
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Period</label>
                    <input
                      type="text"
                      value={expPeriod}
                      onChange={(e) => setExpPeriod(e.target.value)}
                      placeholder="June 2026 – July 2026"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Company URL (optional)</label>
                    <input
                      type="url"
                      value={expLink}
                      onChange={(e) => setExpLink(e.target.value)}
                      placeholder="https://example.com"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Bullet Points (one per line)</label>
                  <textarea
                    rows={4}
                    value={expPoints}
                    onChange={(e) => setExpPoints(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Tech Stack (comma-separated)</label>
                    <input
                      type="text"
                      value={expTech}
                      onChange={(e) => setExpTech(e.target.value)}
                      placeholder="React, Node.js, PostgreSQL"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Certificate Path / URL (optional)</label>
                    <input
                      type="text"
                      value={expCert}
                      onChange={(e) => setExpCert(e.target.value)}
                      placeholder="/certificates/..."
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
                  >
                    <Check size={15} /> {editingExpId ? 'Update' : 'Add Experience'}
                  </button>
                  <button
                    type="button"
                    onClick={resetExpForm}
                    className="px-4 py-2 rounded-lg bg-[#21262d] text-[#c9d1d9] text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {data.experiences.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-xl bg-[#161b22] border border-[#30363d] flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="flex-1 min-w-[240px]">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <h3 className="text-base font-semibold text-white">{exp.role}</h3>
                      <span className="text-xs font-mono text-[#8b949e] bg-[#21262d] px-2.5 py-0.5 rounded-full">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-sm text-[#58a6ff] mb-2">{exp.company}</p>
                    <ul className="space-y-1 mb-3">
                      {exp.points.map((pt, i) => (
                        <li key={i} className="text-xs text-[#8b949e] flex gap-2">
                          <span className="text-[#58a6ff]">▹</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-1.5">
                      {exp.tech.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] px-2 py-0.5 rounded bg-[rgba(88,166,255,0.1)] text-[#58a6ff] border border-[rgba(88,166,255,0.2)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveExperience(idx, 'up')}
                      disabled={idx === 0}
                      className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveExperience(idx, 'down')}
                      disabled={idx === data.experiences.length - 1}
                      className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditExp(exp)}
                      className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white cursor-pointer"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExperience(exp)}
                      className="p-2 rounded-lg bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-[#f87171] cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= PROJECTS TAB ================= */}
        {activeTab === 'projects' && (
          <section>
            <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-white mb-1">Projects</h2>
                <p className="text-sm text-[#8b949e]">
                  Add, edit, reorder, or mark projects as in progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetProjForm();
                  setShowProjForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
              >
                <Plus size={15} /> Add Project
              </button>
            </div>

            {showProjForm && (
              <form
                onSubmit={saveProject}
                className="p-6 mb-6 rounded-xl bg-[#161b22] border border-[rgba(88,166,255,0.35)] space-y-4"
              >
                <h3 className="font-semibold text-white">
                  {editingProjId ? 'Edit Project' : 'Add Project'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Title *</label>
                    <input
                      type="text"
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      required
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Primary Language</label>
                    <select
                      value={projLang}
                      onChange={(e) => setProjLang(e.target.value)}
                      className={inputCls}
                    >
                      {LANG_OPTIONS.map((l) => (
                        <option key={l.name} value={l.name}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Description *</label>
                  <textarea
                    rows={3}
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    required
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={projTags}
                      onChange={(e) => setProjTags(e.target.value)}
                      placeholder="Machine Learning, IoT"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>GitHub URL (optional)</label>
                    <input
                      type="url"
                      value={projGithub}
                      onChange={(e) => setProjGithub(e.target.value)}
                      placeholder="https://github.com/..."
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={projTech}
                    onChange={(e) => setProjTech(e.target.value)}
                    placeholder="Python, React, MongoDB"
                    className={inputCls}
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-sm text-[#c9d1d9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projInProgress}
                    onChange={(e) => setProjInProgress(e.target.checked)}
                    className="accent-[#58a6ff] w-4 h-4"
                  />
                  <span>Mark as &quot;In Progress&quot;</span>
                </label>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
                  >
                    <Check size={15} /> {editingProjId ? 'Update' : 'Add Project'}
                  </button>
                  <button
                    type="button"
                    onClick={resetProjForm}
                    className="px-4 py-2 rounded-lg bg-[#21262d] text-[#c9d1d9] text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="p-5 rounded-xl bg-[#161b22] border border-[#30363d] flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`lang-dot ${proj.langDot}`} />
                      <span className="text-xs font-mono text-[#8b949e]">{proj.langName}</span>
                      {proj.inProgress && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[rgba(35,134,54,0.12)] text-[#3fb950] border border-[rgba(35,134,54,0.4)] font-mono">
                          In Progress
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveProject(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProject(idx, 'down')}
                        disabled={idx === data.projects.length - 1}
                        className="p-1.5 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditProj(proj)}
                        className="p-1.5 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white cursor-pointer"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(proj)}
                        className="p-1.5 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-[#f87171] cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">{proj.title}</h3>
                    {proj.github && (
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#8b949e] hover:text-[#58a6ff]"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-[#8b949e] leading-relaxed flex-1">
                    {proj.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {proj.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[rgba(88,166,255,0.1)] text-[#58a6ff] border border-[rgba(88,166,255,0.2)] uppercase tracking-wider"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= GALLERY TAB ================= */}
        {activeTab === 'gallery' && (
          <section>
            <div className="flex items-end justify-between flex-wrap gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-white mb-1">Gallery</h2>
                <p className="text-sm text-[#8b949e]">
                  Upload or link photos, edit captions, reorder items, and preview in fullscreen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGalleryForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] hover:bg-[#79b8ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
              >
                <Plus size={15} /> Add Photo
              </button>
            </div>

            {showGalleryForm && (
              <form
                onSubmit={addGalleryItem}
                className="p-6 mb-6 rounded-xl bg-[#161b22] border border-[rgba(88,166,255,0.35)] space-y-4"
              >
                <h3 className="font-semibold text-white">Add Gallery Photo</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Image URL or Local Path</label>
                    <input
                      type="text"
                      value={galSrc}
                      onChange={(e) => {
                        setGalSrc(e.target.value);
                        setGalPreview(e.target.value || null);
                      }}
                      placeholder="https://... or /gallery/photo.jpg"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Alt / Label</label>
                    <input
                      type="text"
                      value={galAlt}
                      onChange={(e) => setGalAlt(e.target.value)}
                      placeholder="Hackathon Team Photo"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Or Upload Image File</label>
                  <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border border-dashed border-[#30363d] hover:border-[#58a6ff] bg-[#0d1117] cursor-pointer transition-colors">
                    <UploadCloud size={22} className="text-[#58a6ff]" />
                    <span className="text-xs text-[#8b949e]">Click to choose an image file</span>
                    <input type="file" accept="image/*" onChange={handleGalleryFile} className="hidden" />
                  </label>
                </div>

                {galPreview && (
                  <div className="flex justify-center p-2 rounded-lg bg-[#0d1117] border border-[#30363d]">
                    <img
                      src={galPreview}
                      alt="Preview"
                      className="max-h-48 rounded-lg object-contain"
                    />
                  </div>
                )}

                <div>
                  <label className={labelCls}>Caption</label>
                  <textarea
                    rows={2}
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    placeholder="Story behind this photo..."
                    className={inputCls}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#58a6ff] text-[#0d1117] font-semibold text-sm cursor-pointer"
                  >
                    <Check size={15} /> Add to Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGalleryForm(false);
                      setGalPreview(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#21262d] text-[#c9d1d9] text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.gallery.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#161b22] border border-[#30363d] overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setViewerIndex(idx)}
                    className="relative h-44 w-full bg-[#0d1117] overflow-hidden group cursor-pointer"
                  >
                    <img
                      src={item.src}
                      alt={item.alt || `Gallery item ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                  <div className="p-4 flex flex-col gap-2.5 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-white truncate">
                        {item.alt || `Image #${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveGalleryItem(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronUp size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveGalleryItem(idx, 'down')}
                          disabled={idx === data.gallery.length - 1}
                          className="p-1 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronDown size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGalId(item.id);
                            setEditGalCaption(item.caption);
                          }}
                          className="p-1 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-white cursor-pointer"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteGalleryItem(item)}
                          className="p-1 rounded bg-[#0d1117] border border-[#30363d] text-[#8b949e] hover:text-[#f87171] cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {editingGalId === item.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={editGalCaption}
                          onChange={(e) => setEditGalCaption(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-[#0d1117] border border-[#30363d] rounded text-xs text-[#c9d1d9]"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => saveGalleryCaption(item.id)}
                            className="px-2.5 py-1 rounded bg-[#58a6ff] text-[#0d1117] font-semibold text-xs cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingGalId(null)}
                            className="px-2.5 py-1 rounded bg-[#21262d] text-[#c9d1d9] text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#8b949e] line-clamp-3 leading-relaxed">
                        {item.caption || 'No caption.'}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {viewerIndex !== null && (
        <AdminMediaViewer
          items={data.gallery}
          activeIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onNavigate={setViewerIndex}
        />
      )}
    </div>
  );
}
