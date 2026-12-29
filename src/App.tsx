import { useEffect, useMemo, useRef, useState } from 'react';
import { AppShell, type NavTab, type SyncStatus } from './components/AppShell';
import { AnnualPlanView } from './components/AnnualPlanView';
import { AuthGate } from './components/AuthGate';
import { DashboardView } from './components/DashboardView';
import { GoalsView } from './components/GoalsView';
import { MovementsView } from './components/MovementsView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { QuickEntryModal } from './components/QuickEntryModal';
import { DEFAULT_MONTH, SEED_STATE } from './data/seedData';
import {
  getCurrentSession,
  isSupabaseConfigured,
  loadRemoteState,
  onAuthChange,
  saveRemoteState,
  signOutUser,
  subscribeRemoteState,
  type Session,
} from './lib/supabase';
import type { AppState, FinanceItem, GoalItem, PersonId, PersonProfile } from './types/finance';
import { computeMonthSummary, updateRecurringFromMonth } from './utils/calculations';

const STORAGE_KEY = 'gestor-do-casal:v1';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.people || !parsed?.items || !parsed?.config) return SEED_STATE;
    return parsed;
  } catch {
    return SEED_STATE;
  }
}

export function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>(DEFAULT_MONTH);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FinanceItem | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isSupabaseConfigured ? 'saving' : 'local'
  );
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(isSupabaseConfigured);
  const remoteLoadedRef = useRef(false);
  const lastRemoteUpdatedAtRef = useRef<string | null>(null);

  const activeUser = useMemo(
    () => state.people.find((p) => p.id === state.config.activeUserId) ?? state.people[0],
    [state.people, state.config.activeUserId]
  );

  // Apply active person's theme and palette dynamically
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', activeUser.preferredTheme);
    root.setAttribute('data-palette', activeUser.preferredPalette);
  }, [activeUser.preferredTheme, activeUser.preferredPalette]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Watch Supabase Auth session when configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    getCurrentSession().then((curr) => {
      if (!cancelled) {
        setSession(curr);
        setAuthChecking(false);
      }
    });
    const unsubscribe = onAuthChange((nextSession) => {
      setSession(nextSession);
      setAuthChecking(false);
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Load & subscribe to Supabase if configured and authenticated
  useEffect(() => {
    if (!isSupabaseConfigured || !session) return;
    let cancelled = false;

    loadRemoteState().then((remote) => {
      if (cancelled) return;
      remoteLoadedRef.current = true;
      if (remote?.people && remote?.items) {
        lastRemoteUpdatedAtRef.current = remote.updatedAt;
        setState(remote);
        setSyncStatus('synced');
      } else {
        saveRemoteState(state).then((res) => {
          if (!cancelled) setSyncStatus(res.ok ? 'synced' : 'error');
        });
      }
    });

    const unsubscribe = subscribeRemoteState((remote) => {
      if (remote.updatedAt && remote.updatedAt === lastRemoteUpdatedAtRef.current) return;
      lastRemoteUpdatedAtRef.current = remote.updatedAt;
      setState(remote);
      setSyncStatus('synced');
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Auto-save changes to Supabase (debounced)
  useEffect(() => {
    if (!isSupabaseConfigured || !session || !remoteLoadedRef.current) return;
    if (state.updatedAt === lastRemoteUpdatedAtRef.current) return;

    const timer = window.setTimeout(() => {
      setSyncStatus('saving');
      lastRemoteUpdatedAtRef.current = state.updatedAt;
      saveRemoteState(state).then((res) => {
        setSyncStatus(res.ok ? 'synced' : 'error');
      });
    }, 800);

    return () => window.clearTimeout(timer);
  }, [state, session]);

  const summary = useMemo(
    () => computeMonthSummary(state, selectedMonth),
    [state, selectedMonth]
  );

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSwitchUser = (id: PersonId) => {
    updateState((prev) => ({
      ...prev,
      config: { ...prev.config, activeUserId: id },
    }));
  };

  const handleToggleTheme = () => {
    const nextTheme = activeUser.preferredTheme === 'dark' ? 'light' : 'dark';
    updateState((prev) => ({
      ...prev,
      people: prev.people.map((p) =>
        p.id === activeUser.id ? { ...p, preferredTheme: nextTheme } : p
      ) as [PersonProfile, PersonProfile],
    }));
  };

  const handleSaveNewItem = (item: FinanceItem) => {
    updateState((prev) => ({
      ...prev,
      items: [item, ...prev.items],
    }));
  };

  const handleUpdateExistingItem = (
    itemId: string,
    updates: { amount: number; title: string; description?: string },
    mode: 'future' | 'single_month' | 'all'
  ) => {
    updateState((prev) => ({
      ...prev,
      items: updateRecurringFromMonth(prev.items, itemId, selectedMonth, updates, mode),
    }));
  };

  const handleDeleteItem = (itemId: string) => {
    updateState((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }));
  };

  const handleTogglePaid = (itemId: string, monthKey: string) => {
    updateState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const curr = Boolean(item.paidByMonth?.[monthKey]);
        return {
          ...item,
          paidByMonth: {
            ...(item.paidByMonth ?? {}),
            [monthKey]: !curr,
          },
        };
      }),
    }));
  };

  const handleAddGoal = (goal: GoalItem) => {
    updateState((prev) => ({
      ...prev,
      goals: [...prev.goals, goal],
    }));
  };

  const handleContributeGoal = (goalId: string, amount: number) => {
    updateState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId ? { ...g, currentAmount: Math.round((g.currentAmount + amount) * 100) / 100 } : g
      ),
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    updateState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  };

  const handleUpdatePerson = (id: PersonId, patch: Partial<PersonProfile>) => {
    updateState((prev) => ({
      ...prev,
      people: prev.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) as [
        PersonProfile,
        PersonProfile
      ],
    }));
  };

  const handleUpdateConfig = (patch: Partial<AppState['config']>) => {
    updateState((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }));
  };

  const handleSyncSupabase = async (): Promise<string> => {
    if (!isSupabaseConfigured) {
      return 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env para ativar a nuvem.';
    }
    const res = await saveRemoteState(state);
    return res.ok
      ? 'Dados sincronizados com sucesso no Supabase!'
      : `Erro ao sincronizar: ${res.error}`;
  };

  const handleResetSeed = () => {
    setState(SEED_STATE);
    setSelectedMonth(DEFAULT_MONTH);
  };

  const openQuickAdd = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEditItem = (item: FinanceItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  if (isSupabaseConfigured && authChecking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-secondary)',
          fontWeight: 700,
        }}
      >
        Verificando acesso...
      </div>
    );
  }

  if (isSupabaseConfigured && !session) {
    return <AuthGate coupleName={state.config.coupleName} />;
  }

  return (
    <>
      <AppShell
        coupleName={state.config.coupleName}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        people={state.people}
        activeUserId={state.config.activeUserId}
        onSwitchUser={handleSwitchUser}
        onToggleTheme={handleToggleTheme}
        onOpenQuickAdd={openQuickAdd}
        onClearAll={() => {
          if (
            window.confirm(
              'Tem certeza que deseja excluir todas as entradas e saídas para começar do zero?'
            )
          ) {
            setState((prev) => ({
              ...prev,
              items: [],
              paidOverrides: {},
              monthlyOverrides: {},
            }));
          }
        }}
        syncStatus={syncStatus}
        userEmail={session?.user?.email}
        onSignOut={() => {
          remoteLoadedRef.current = false;
          void signOutUser();
        }}
      >
        {activeTab === 'dashboard' && (
          <DashboardView
            summary={summary}
            people={state.people}
            activeUserId={state.config.activeUserId}
            goals={state.goals}
            onGoToTab={setActiveTab}
            onQuickAdd={openQuickAdd}
          />
        )}

        {activeTab === 'lancamentos' && (
          <MovementsView
            summary={summary}
            people={state.people}
            onEditItem={openEditItem}
            onDeleteItem={handleDeleteItem}
            onTogglePaid={handleTogglePaid}
            onQuickAdd={openQuickAdd}
          />
        )}

        {activeTab === 'anual' && (
          <AnnualPlanView
            state={state}
            selectedMonth={selectedMonth}
            onSelectMonth={(m) => {
              setSelectedMonth(m);
              setActiveTab('dashboard');
            }}
            onOpenPlanModal={openQuickAdd}
            onEditItem={openEditItem}
          />
        )}

        {activeTab === 'metas' && (
          <GoalsView
            goals={state.goals}
            people={state.people}
            onAddGoal={handleAddGoal}
            onContributeGoal={handleContributeGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'perfil' && (
          <ProfileSettingsView
            state={state}
            supabaseOnline={isSupabaseConfigured}
            onUpdatePerson={handleUpdatePerson}
            onUpdateConfig={handleUpdateConfig}
            onSyncSupabase={handleSyncSupabase}
            onResetSeed={handleResetSeed}
          />
        )}
      </AppShell>

      {modalOpen && (
        <QuickEntryModal
          key={editingItem?.id ?? 'new'}
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
          people={state.people}
          activeUserId={state.config.activeUserId}
          selectedMonth={selectedMonth}
          splitPercentP1={summary.splitPercentP1}
          splitPercentP2={summary.splitPercentP2}
          editingItem={editingItem}
          onSaveNew={handleSaveNewItem}
          onUpdateExisting={handleUpdateExistingItem}
        />
      )}
    </>
  );
}

export default App;
