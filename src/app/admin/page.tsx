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

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!active) return;
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
        }
      })
      .catch(() => {
        // Ignore session check errors and leave the login screen visible
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' });
      } else {
        setUser(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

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
