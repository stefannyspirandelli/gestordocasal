import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState } from '../types/finance';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const WORKSPACE_SLUG = 'gestor-do-casal-principal';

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
