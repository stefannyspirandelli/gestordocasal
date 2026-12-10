import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { AppState } from '../types/finance';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL) as string | undefined;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const WORKSPACE_SLUG = 'gestor-do-casal-principal';

export type { Session, User };

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function onAuthChange(callback: (session: Session | null) => void): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado no .env' };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }
  return { ok: true };
}

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; needsConfirmation?: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado no .env' };
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }
  const needsConfirmation = Boolean(data.user && !data.session);
  return { ok: true, needsConfirmation };
}

export async function signOutUser(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

function translateAuthError(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-mail ainda não confirmado. Confirme no link recebido ou desative a confirmação de e-mail no Supabase.';
  }
  if (lower.includes('user already registered')) {
    return 'Este e-mail já está cadastrado. Use a aba "Entrar".';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha precisa ter pelo menos 6 caracteres.';
  }
  return msg;
}

export async function loadRemoteState(): Promise<AppState | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('couple_workspaces')
    .select('state')
    .eq('slug', WORKSPACE_SLUG)
    .maybeSingle();

  if (error) {
    console.warn('Supabase loadRemoteState error:', error.message);
    return null;
  }
  return (data?.state as AppState) ?? null;
}

export async function saveRemoteState(state: AppState): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado no .env' };

  const { error } = await supabase.from('couple_workspaces').upsert(
    {
      slug: WORKSPACE_SLUG,
      couple_name: state.config.coupleName,
      state,
      updated_at: state.updatedAt || new Date().toISOString(),
    },
    { onConflict: 'slug' }
  );

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export function subscribeRemoteState(onRemoteChange: (nextState: AppState) => void): () => void {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('couple-workspace-sync')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'couple_workspaces',
        filter: `slug=eq.${WORKSPACE_SLUG}`,
      },
      (payload) => {
        const record = payload.new as { state?: AppState } | undefined;
        if (record?.state?.people && record?.state?.items) {
          onRemoteChange(record.state);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
