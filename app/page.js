'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      // 1. Check if Supabase has a valid session
      const { data: { session } } = await supabase.auth.getSession();

      // 2. Traffic Control Logic
      if (session) {
        // If they have an ID, send them to the report form
        router.push('/report');
      } else {
        // If they are a stranger, send them to login
        router.push('/login');
      }
    };

    checkUser();
  }, [router]);

  // We show a simple loading state while the "bouncer" works
  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-950">
      <div className="text-zinc-500 animate-pulse font-mono">
        Authenticating...
      </div>
    </div>
  );
}