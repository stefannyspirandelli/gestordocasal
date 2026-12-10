import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Lightbulb,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wallet,
} from 'lucide-react';
import type { GoalItem, MonthSummary, PersonId, PersonProfile } from '../types/finance';
import { formatBRL, formatMonthLabel } from '../utils/format';

interface DashboardViewProps {
  summary: MonthSummary;
  people: [PersonProfile, PersonProfile];
  activeUserId: PersonId;
  goals: GoalItem[];
  onGoToTab: (tab: 'lancamentos' | 'anual' | 'metas' | 'perfil') => void;
  onQuickAdd: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  people,
  activeUserId,
  goals,
  onGoToTab,
  onQuickAdd,
}) => {
  const [focusScope, setFocusScope] = useState<'casal' | PersonId>('casal');
  const activeUser = people.find((p) => p.id === activeUserId) ?? people[0];

  const displayEntradas =
    focusScope === 'casal'
      ? summary.totalEntradas
      : focusScope === 'p1'
      ? summary.p1.entradas
      : summary.p2.entradas;

  const displaySaidas =
    focusScope === 'casal'
      ? summary.totalSaidas
      : focusScope === 'p1'
      ? summary.p1.saidas
      : summary.p2.saidas;

  const displaySaldo =
    focusScope === 'casal'
      ? summary.totalSaldoLiquido
      : focusScope === 'p1'
      ? summary.p1.saldoLiquido
      : summary.p2.saldoLiquido;

  const displayProvisoes =
    focusScope === 'casal'
      ? summary.totalProvisoes
      : focusScope === 'p1'
      ? Math.round((summary.totalProvisoes * summary.splitPercentP1) / 100)
      : Math.round((summary.totalProvisoes * summary.splitPercentP2) / 100);

  const totalDebit = people[0].debitBalance + people[1].debitBalance;
  const maxBar = Math.max(
    summary.p1.entradas,
    summary.p1.saidas,
    summary.p2.entradas,
    summary.p2.saidas,
    1
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Hero Banner */}
      <section
        style={{
          background: 'var(--hero-gradient)',
          borderRadius: 'var(--radius-lg)',
          padding: '22px',
          color: '#ffffff',
          boxShadow: 'var(--shadow-accent)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, opacity: 0.9, letterSpacing: '0.02em' }}>
              OLÁ, {activeUser.name.toUpperCase()} • {formatMonthLabel(summary.monthKey).toUpperCase()}
            </div>
            <h1 style={{ margin: '6px 0 4px', fontSize: '1.55rem', fontWeight: 800 }}>
              Painel Financeiro do Casal
            </h1>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.92 }}>
              Rateio atual do casal:{' '}
              <strong>
                {people[0].name} {summary.splitPercentP1}%
              </strong>{' '}
              •{' '}
              <strong>
                {people[1].name} {summary.splitPercentP2}%
              </strong>{' '}
              • Disponível em conta: <strong>{formatBRL(totalDebit)}</strong>
            </p>
          </div>

          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(255,255,255,0.18)',
              borderRadius: 'var(--radius-full)',
              padding: 4,
              gap: 4,
            }}
          >
            {[
              { id: 'casal' as const, label: 'Casal' },
              { id: 'p1' as const, label: people[0].name },
              { id: 'p2' as const, label: people[1].name },
            ].map((tab) => {
              const active = focusScope === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFocusScope(tab.id)}
                  style={{
                    border: 'none',
                    borderRadius: '999px',
                    padding: '6px 13px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: active ? '#ffffff' : 'transparent',
                    color: active ? '#181326' : '#ffffff',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 Main KPI Cards */}
      <section className="grid-kpis">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              ENTRADAS
            </span>
            <span className="pill pill-income">
              <ArrowUpRight size={14} /> Receitas
            </span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 10, color: 'var(--income)' }}>
            {formatBRL(displayEntradas)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
            Salários, vale e recebimentos
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              SAÍDAS
            </span>
            <span className="pill pill-expense">
              <ArrowDownRight size={14} /> Despesas
            </span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 10, color: 'var(--expense)' }}>
            {formatBRL(displaySaidas)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
            Fixos, cartões e cota do casal
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              SALDO LÍQUIDO
            </span>
            <span className={`pill ${displaySaldo >= 0 ? 'pill-income' : 'pill-expense'}`}>
              <Wallet size={14} /> {displaySaldo >= 0 ? 'Positivo' : 'Atenção'}
            </span>
          </div>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: 800,
              marginTop: 10,
              color: displaySaldo >= 0 ? 'var(--text-primary)' : 'var(--expense)',
            }}
          >
            {formatBRL(displaySaldo)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
            Resultado após todas as saídas
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              PROVISÕES
            </span>
            <span className="pill pill-provision">
              <ShieldCheck size={14} /> Planejado
            </span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 10, color: 'var(--provision)' }}>
            {formatBRL(displayProvisoes)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
            Reserva mensal + metas + anuais
          </div>
        </div>
      </section>

      {/* Individual vs Couple Comparison */}
      <section className="grid-2">
        {people.map((person, idx) => {
          const breakdown = idx === 0 ? summary.p1 : summary.p2;
          const pct = idx === 0 ? summary.splitPercentP1 : summary.splitPercentP2;
          const pillClass = person.preferredPalette === 'azul' ? 'pill-azul' : 'pill-rosa';
          const barColor =
            person.preferredPalette === 'azul' ? '#2563eb' : '#ec4899';

          return (
            <div className="card" key={person.id}>
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: barColor,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                    }}
                  >
                    {person.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>{person.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {person.gender === 'feminina' ? 'Feminina' : 'Masculina'} • Cota casal {pct}%
                    </div>
                  </div>
                </div>
                <span className={`pill ${pillClass}`}>
                  Saldo: {formatBRL(breakdown.saldoLiquido)}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Entradas Totais</span>
                  <strong style={{ color: 'var(--income)' }}>{formatBRL(breakdown.entradas)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Gastos Fixos Individuais</span>
                  <strong>{formatBRL(breakdown.fixosIndividuais)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Cota Gastos do Casal ({pct}%)</span>
                  <strong>{formatBRL(breakdown.casalCota)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Cartões de Crédito</span>
                  <strong>{formatBRL(breakdown.cartoesCredito)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Outras Saídas / Acertos</span>
                  <strong>{formatBRL(breakdown.outrasSaidas)}</strong>
                </div>
                <div
                  style={{
                    borderTop: '1px solid var(--border-color)',
                    paddingTop: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Saídas Totais</span>
                  <strong style={{ color: 'var(--expense)' }}>{formatBRL(breakdown.saidas)}</strong>
                </div>
              </div>

              {/* Mini visual bar */}
              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem' }}>
                  <span style={{ width: 58, color: 'var(--text-muted)' }}>Entradas</span>
                  <div className="progress-track" style={{ flex: 1 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, (breakdown.entradas / maxBar) * 100)}%`,
                        background: 'var(--income)',
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem' }}>
                  <span style={{ width: 58, color: 'var(--text-muted)' }}>Saídas</span>
                  <div className="progress-track" style={{ flex: 1 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, (breakdown.saidas / maxBar) * 100)}%`,
                        background: 'var(--expense)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Suggestions + Couple Expenses & Goals Preview */}
      <section className="grid-2">
        {/* Sugestões */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Lightbulb size={18} color="var(--provision)" />
              Sugestões Inteligentes
            </h2>
            <button className="btn btn-ghost btn-sm" onClick={() => onGoToTab('anual')}>
              Ver ano <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {summary.suggestions.map((sug) => {
              const bg =
                sug.tone === 'warning'
                  ? 'var(--expense-soft)'
                  : sug.tone === 'positive'
                  ? 'var(--income-soft)'
                  : 'var(--info-soft)';
              const color =
                sug.tone === 'warning'
                  ? 'var(--expense)'
                  : sug.tone === 'positive'
                  ? 'var(--income)'
                  : 'var(--info)';
              return (
                <div
                  key={sug.id}
                  style={{
                    background: bg,
                    borderRadius: 'var(--radius-md)',
                    padding: '12px 14px',
                    display: 'flex',
                    gap: 11,
                    alignItems: 'flex-start',
                  }}
                >
                  <div style={{ color, marginTop: 2 }}>
                    {sug.tone === 'warning' ? (
                      <AlertTriangle size={17} />
                    ) : sug.tone === 'positive' ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Sparkles size={17} />
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                      {sug.title}
                    </div>
                    <div style={{ fontSize: '0.81rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                      {sug.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Metas + Resumo Gastos Casal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Users size={18} color="var(--accent)" />
                Gastos em Casal no Mês
              </h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onGoToTab('lancamentos')}>
                Detalhar <ArrowRight size={14} />
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Total compartilhado ({summary.splitPercentP1}% / {summary.splitPercentP2}%)
              </span>
              <strong style={{ fontSize: '1.15rem' }}>{formatBRL(summary.totalGastosCasal)}</strong>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="pill pill-rosa">
                {people[0].name}: {formatBRL(summary.p1.casalCota)}
              </span>
              <span className="pill pill-azul">
                {people[1].name}: {formatBRL(summary.p2.casalCota)}
              </span>
              <span className="pill pill-neutral">
                <CreditCard size={13} /> Cartões: {formatBRL(summary.p1.cartoesCredito + summary.p2.cartoesCredito)}
              </span>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Target size={18} color="var(--accent)" />
                Metas em Andamento
              </h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onGoToTab('metas')}>
                Gerenciar <ArrowRight size={14} />
              </button>
            </div>
            {goals.length === 0 ? (
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Nenhuma meta cadastrada ainda.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {goals.slice(0, 3).map((goal) => {
                  const pct = Math.min(100, Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100));
                  return (
                    <div key={goal.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 5 }}>
                        <span style={{ fontWeight: 700 }}>{goal.title}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {formatBRL(goal.currentAmount)} / {formatBRL(goal.targetAmount)} ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${pct}%`,
                            background: goal.color === 'azul' ? '#2563eb' : goal.color === 'emerald' ? '#10b981' : '#ec4899',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={onQuickAdd}>
                <PiggyBank size={15} /> Lançar gasto rápido
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
