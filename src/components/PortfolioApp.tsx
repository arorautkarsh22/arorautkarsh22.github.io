'use client';

import { useState, useEffect } from 'react';
import Hero from '@/components/Hero';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import About from '@/components/About';
import Experience from '@/components/Experience';
import Projects from '@/components/Projects';
import Gallery from '@/components/Gallery';
import LoadingScreen from '@/components/LoadingScreen';
import AdminLogin from '@/components/Admin/AdminLogin';
import AdminPanel from '@/components/Admin/AdminPanel';
import { usePortfolio } from '@/components/PortfolioProvider';
import { getActiveAdminSession, type AdminUser } from '@/lib/portfolioStore';

export default function PortfolioApp() {
  const { data } = usePortfolio();
  const [hash, setHash] = useState('');
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    setHash(window.location.hash);
    setUser(getActiveAdminSession());

    const handleHashChange = () => {
      setHash(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (hash === '#admin') {
    if (user) {
      return (
        <AdminPanel
          user={user}
          onBackToSite={() => {
            window.location.hash = '';
          }}
          onLogout={() => setUser(null)}
        />
      );
    }
    return (
      <AdminLogin
        onLoginSuccess={(authedUser) => setUser(authedUser)}
        onBackToSite={() => {
          window.location.hash = '';
        }}
      />
    );
  }

  const orderedSections = [...data.sections]
    .sort((a, b) => a.sort_order - b.sort_order)
    .filter((s) => s.visible !== false);

  const sectionComponents = {
    about: About,
    experience: Experience,
    projects: Projects,
    gallery: Gallery,
  };

  return (
    <main className="flex-1">
      <LoadingScreen />
      <ScrollProgressBar />
      <Hero />
      {orderedSections.map((sec) => {
        const Component = sectionComponents[sec.id];
        if (!Component) return null;
        return <Component key={sec.id} />;
      })}
    </main>
  );
}
