import { useEffect, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import type { Session } from '@supabase/supabase-js';
import { getAuthRedirectUrl } from '@/lib/authRedirect';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

async function establishSessionFromUrl(url: string): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase não configurado') };
  }

  const parsed = Linking.parse(url);
  const query = parsed.queryParams ?? {};
  const code = typeof query.code === 'string' ? query.code : undefined;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return { error: error ? new Error(error.message) : null };
  }

  const hash = url.split('#')[1];
  if (hash) {
    const params = new URLSearchParams(hash);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      return { error: error ? new Error(error.message) : null };
    }
  }

  return { error: null };
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    const handleUrl = (event: { url: string }) => {
      void establishSessionFromUrl(event.url);
    };
    const linkSub = Linking.addEventListener('url', handleUrl);
    Linking.getInitialURL().then((url) => {
      if (url) void establishSessionFromUrl(url);
    });

    return () => {
      subscription.unsubscribe();
      linkSub.remove();
    };
  }, []);

  const signInWithGoogle = async () => {
    if (!supabase) {
      return { error: new Error('Supabase não configurado') };
    }
    const redirectUrl = getAuthRedirectUrl();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });
    if (error) return { error: new Error(error.message) };
    if (data?.url) {
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
      if (result.type === 'success' && result.url) {
        return establishSessionFromUrl(result.url);
      }
      if (result.type === 'cancel' || result.type === 'dismiss') {
        return { error: new Error('Login com Google cancelado') };
      }
    }
    return { error: null };
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!supabase) {
      return { error: new Error('Supabase não configurado') };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { error: error ? new Error(error.message) : null };
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    metadata: { full_name: string; data_nascimento?: string }
  ) => {
    if (!supabase) {
      return { error: new Error('Supabase não configurado'), needsEmailConfirmation: false };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: metadata,
        emailRedirectTo: getAuthRedirectUrl(),
      },
    });
    if (error) {
      return { error: new Error(error.message), needsEmailConfirmation: false };
    }
    return {
      error: null,
      needsEmailConfirmation: !data.session,
    };
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
  };

  return {
    session,
    user: session?.user ?? null,
    loading,
    isAuthenticated: !!session,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    isConfigured: !!supabase,
  };
}
