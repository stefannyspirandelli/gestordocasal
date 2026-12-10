import React, { useMemo, useState } from 'react';
import { CalendarRange, ChevronLeft, ChevronRight, Plus, Repeat, ShieldCheck } from 'lucide-react';
import type { AppState, FinanceItem } from '../types/finance';
import { CATEGORY_META, computeMonthSummary } from '../utils/calculations';
import { formatBRL, formatMonthLabel, getYearMonths, parseMonthKey } from '../utils/format';

interface AnnualPlanViewProps {
  state: AppState;
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
  onOpenPlanModal: () => void;
  onEditItem: (item: FinanceItem) => void;
}

export const AnnualPlanView: React.FC<AnnualPlanViewProps> = ({
  state,
  selectedMonth,
  onSelectMonth,
  onOpenPlanModal,
  onEditItem,
}) => {
  const initialYear = parseMonthKey(selectedMonth).year;
  const [year, setYear] = useState(initialYear);

  const monthsSummary = useMemo(() => {
    return getYearMonths(year).map((mKey) => computeMonthSummary(state, mKey));
  }, [state, year]);

  const annualTotals = useMemo(() => {
    return monthsSummary.reduce(
      (acc, m) => ({
        entradas: acc.entradas + m.totalEntradas,
        saidas: acc.saidas + m.totalSaidas,
        saldo: acc.saldo + m.totalSaldoLiquido,
        provisoes: acc.provisoes + m.totalProvisoes,
      }),
      { entradas: 0, saidas: 0, saldo: 0, provisoes: 0 }
    );
  }, [monthsSummary]);

  const plannedAndRecurring = useMemo(() => {
    return state.items.filter(
      (i) => i.frequency === 'recurring' || i.frequency === 'installment' || i.isProvisioned
    );
  }, [state.items]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarRange size={21} color="var(--accent)" />
              Planejamento Anual & Recorrências
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Cadastre gastos planejados para o ano todo e mantenha salários, vale-alimentação e fixos ativos em todos os meses.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-full)',
                padding: '4px 8px',
              }}
            >
              <button className="btn btn-ghost btn-sm" onClick={() => setYear((y) => y - 1)}>
                <ChevronLeft size={16} />
              </button>
              <strong style={{ minWidth: 50, textAlign: 'center' }}>{year}</strong>
              <button className="btn btn-ghost btn-sm" onClick={() => setYear((y) => y + 1)}>
                <ChevronRight size={16} />
              </button>
            </div>
            <button className="btn btn-primary btn-sm" onClick={onOpenPlanModal}>
              <Plus size={16} /> Planejar Gasto
            </button>
          </div>
        </div>

        {/* Annual Totals Strip */}
        <div className="grid-kpis" style={{ marginTop: 18 }}>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              ENTRADAS EM {year}
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--income)', marginTop: 4 }}>
              {formatBRL(annualTotals.entradas)}
            </div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              SAÍDAS EM {year}
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--expense)', marginTop: 4 }}>
              {formatBRL(annualTotals.saidas)}
            </div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              SALDO ACUMULADO {year}
            </div>
            <div
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                color: annualTotals.saldo >= 0 ? 'var(--text-primary)' : 'var(--expense)',
                marginTop: 4,
              }}
            >
              {formatBRL(annualTotals.saldo)}
            </div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              PROVISÕES PLANEJADAS
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--provision)', marginTop: 4 }}>
              {formatBRL(annualTotals.provisoes)}
            </div>
          </div>
        </div>
      </div>

      {/* 12 Months Grid */}
      <div className="grid-3">
        {monthsSummary.map((m) => {
          const isCurrent = m.monthKey === selectedMonth;
          return (
            <button
              key={m.monthKey}
              onClick={() => onSelectMonth(m.monthKey)}
              className="card"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: isCurrent ? 'var(--accent)' : 'var(--border-color)',
                boxShadow: isCurrent ? 'var(--shadow-accent)' : 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                  {formatMonthLabel(m.monthKey)}
                </strong>
                <span className={`pill ${m.totalSaldoLiquido >= 0 ? 'pill-income' : 'pill-expense'}`}>
                  {formatBRL(m.totalSaldoLiquido)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Entradas</span>
                <strong style={{ color: 'var(--income)' }}>{formatBRL(m.totalEntradas)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Saídas</span>
                <strong style={{ color: 'var(--expense)' }}>{formatBRL(m.totalSaidas)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Provisões</span>
                <strong style={{ color: 'var(--provision)' }}>{formatBRL(m.totalProvisoes)}</strong>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recurring and Planned Annual Rules */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Repeat size={18} color="var(--accent)" />
            Regras Fixas, Parcelamentos & Gastos Planejados do Ano
          </h2>
        </div>
        <div className="table-scroll">
          <table className="clean-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Categoria</th>
                <th>Tipo</th>
                <th>Vigência</th>
                <th style={{ textAlign: 'right' }}>Valor Mensal</th>
                <th style={{ textAlign: 'right' }}>Editar</th>
              </tr>
            </thead>
            <tbody>
              {plannedAndRecurring.map((item) => {
                const owner = state.people.find((p) => p.id === item.ownerId)?.name ?? '';
                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{item.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {item.scope === 'casal' ? 'Casal' : owner}
                        {item.description ? ` • ${item.description}` : ''}
                      </div>
                    </td>
                    <td>{CATEGORY_META[item.category].label}</td>
                    <td>
                      {item.frequency === 'recurring' ? (
                        <span className="pill pill-provision">
                          <Repeat size={12} /> Fixo mensal
                        </span>
                      ) : item.frequency === 'installment' ? (
                        <span className="pill pill-azul">
                          Parcelado ({item.installmentStartNumber ?? 1}/{item.installmentsTotal ?? 1})
                        </span>
                      ) : (
                        <span className="pill pill-rosa">
                          <ShieldCheck size={12} /> Planejado
                        </span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Desde {formatMonthLabel(item.startMonth, true)}
                      {item.endMonth ? ` até ${formatMonthLabel(item.endMonth, true)}` : ''}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: 800,
                        color: item.direction === 'entrada' ? 'var(--income)' : 'var(--expense)',
                      }}
                    >
                      {formatBRL(item.amount)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => onEditItem(item)}>
                        Ajustar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
