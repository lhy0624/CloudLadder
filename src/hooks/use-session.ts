"use client";

import { useCallback, useEffect, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export type SessionState = { email: string } | null;

export function useSession() {
  const [session, setSession] = useState<SessionState>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) {
      setSession(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase.auth
      .getSession()
      .then(({ data: { session: s } }) => {
        const email = s?.user?.email ?? null;
        setSession(email ? { email } : null);
      })
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      const email = s?.user?.email ?? null;
      setSession(email ? { email } : null);
      setLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      const email = s?.user?.email ?? null;
      setSession(email ? { email } : null);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  return { session, loading, refresh };
}
