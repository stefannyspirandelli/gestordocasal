import React from 'react';
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  Receipt,
  Settings2,
  Sun,
  Target,
  Trash2,
} from 'lucide-react';
import type { PersonId, PersonProfile } from '../types/finance';
import { addMonths, formatMonthLabel } from '../utils/format';

export type NavTab = 'dashboard' | 'lancamentos' | 'anual' | 'metas' | 'perfil';
export type SyncStatus = 'local' | 'saving' | 'synced' | 'error';

interface AppShellProps {
  coupleName: string;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  people: [PersonProfile, PersonProfile];
  activeUserId: PersonId;
  onSwitchUser: (id: PersonId) => void;
  onToggleTheme: () => void;
  onOpenQuickAdd: () => void;
  onClearAll?: () => void;
  syncStatus: SyncStatus;
  userEmail?: string | null;
  onSignOut?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; shortLabel: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Visão Geral', shortLabel: 'Início', icon: <LayoutDashboard size={19} /> },
  { id: 'lancamentos', label: 'Entradas & Saídas', shortLabel: 'Gastos', icon: <Receipt size={19} /> },
  { id: 'anual', label: 'Plano Anual', shortLabel: 'Anual', icon: <CalendarRange size={19} /> },
  { id: 'metas', label: 'Metas do Casal', shortLabel: 'Metas', icon: <Target size={19} /> },
  { id: 'perfil', label: 'Perfis & Conexões', shortLabel: 'Perfis', icon: <Settings2 size={19} /> },
];

export const AppShell: React.FC<AppShellProps> = ({
  coupleName,
  activeTab,
  onTabChange,
  selectedMonth,
  onMonthChange,
  people,
  activeUserId,
  onSwitchUser,
  onToggleTheme,
  onOpenQuickAdd,
  onClearAll,
  syncStatus,
  userEmail,
  onSignOut,
  children,
}) => {
  const activeUser = people.find((p) => p.id === activeUserId) ?? people[0];

  return (
    <div className="app-layout">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '4px 6px' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                background: 'var(--hero-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                boxShadow: 'var(--shadow-accent)',
                flexShrink: 0,
              }}
            >
              <HeartHandshake size={22} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: '1.02rem', lineHeight: 1.2 }}>
                {coupleName}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {people[0].name} & {people[1].name}
              </div>
            </div>
          </div>

          <button className="btn btn-primary" onClick={onOpenQuickAdd} style={{ width: '100%' }}>
            <Plus size={18} />
            Novo Gasto Rápido
          </button>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onTabChange(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div
          style={{
            background: 'var(--bg-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 12,
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            USANDO AGORA
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {people.map((person) => {
              const active = person.id === activeUserId;
              return (
                <button
                  key={person.id}
                  onClick={() => onSwitchUser(person.id)}
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '7px 8px', fontSize: '0.78rem' }}
                >
                  {person.name}
                </button>
              );
            })}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.74rem',
              color: 'var(--text-secondary)',
            }}
          >
            {syncStatus === 'synced' ? (
              <>
                <Cloud size={14} color="var(--income)" />
                <span>Nuvem sincronizada</span>
              </>
            ) : syncStatus === 'saving' ? (
              <>
                <Cloud size={14} color="var(--provision)" />
                <span>Salvando no Supabase...</span>
              </>
            ) : syncStatus === 'error' ? (
              <>
                <CloudOff size={14} color="var(--expense)" />
                <span>Erro ao sincronizar</span>
              </>
            ) : (
              <>
                <CloudOff size={14} color="var(--text-muted)" />
                <span>Modo local (configure .env)</span>
              </>
            )}
          </div>
          {userEmail && onSignOut && (
            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
              }}
            >
              <span
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={userEmail}
              >
                {userEmail}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={onSignOut}
                title="Sair"
                style={{ padding: '4px 6px' }}
              >
                <LogOut size={14} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  padding: '4px 6px',
                }}
              >
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => onMonthChange(addMonths(selectedMonth, -1))}
                  aria-label="Mês anterior"
                  style={{ padding: '5px 8px', borderRadius: '999px' }}
                >
                  <ChevronLeft size={16} />
                </button>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    minWidth: 118,
                    textAlign: 'center',
                  }}
                >
                  {formatMonthLabel(selectedMonth)}
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => onMonthChange(addMonths(selectedMonth, 1))}
                  aria-label="Próximo mês"
                  style={{ padding: '5px 8px', borderRadius: '999px' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'inline-flex',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  padding: 3,
                  gap: 3,
                }}
              >
                {people.map((p) => {
                  const isActive = p.id === activeUserId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSwitchUser(p.id)}
                      style={{
                        border: 'none',
                        borderRadius: '999px',
                        padding: '5px 11px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: isActive ? 'var(--accent)' : 'transparent',
                        color: isActive ? '#fff' : 'var(--text-secondary)',
                      }}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={onToggleTheme}
                title={`Alternar modo claro/escuro de ${activeUser.name}`}
              >
                {activeUser.preferredTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                <span>{activeUser.preferredTheme === 'dark' ? 'Claro' : 'Escuro'}</span>
              </button>

              <button className="btn btn-primary btn-sm" onClick={onOpenQuickAdd}>
                <Plus size={15} />
                <span>Gasto Rápido</span>
              </button>

              {onClearAll && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={onClearAll}
                  title="Excluir todos os lançamentos e metas para começar do zero"
                  style={{ color: 'var(--expense)' }}
                >
                  <Trash2 size={15} />
                  <span>Excluir Tudo</span>
                </button>
              )}

              {userEmail && onSignOut && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={onSignOut}
                  title={`Sair (${userEmail})`}
                >
                  <LogOut size={15} />
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onTabChange(item.id)}
          >
            {item.icon}
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
