'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLogin from '@/components/Admin/AdminLogin';
import AdminPanel from '@/components/Admin/AdminPanel';
import { supabase } from '@/lib/supabase';
import type { AdminUser } from '@/lib/portfolioStore';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' });
      }
      setChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!checked) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center text-[#8b949e] text-sm">
        Loading Admin Portal...
      </div>
    );
  }

  if (user) {
    return (
      <AdminPanel
        user={user}
        onBackToSite={() => router.push('/')}
        onLogout={() => setUser(null)}
      />
    );
  }

  return (
    <AdminLogin
      onLoginSuccess={(authedUser) => setUser(authedUser)}
      onBackToSite={() => router.push('/')}
    />
  );
}
