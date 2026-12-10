import React, { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Repeat, Trash2, Users } from 'lucide-react';
import type { FinanceItem, MonthSummary, PersonId, PersonProfile } from '../types/finance';
import { CATEGORY_META } from '../utils/calculations';
import { formatBRL, formatMonthLabel } from '../utils/format';

interface MovementsViewProps {
  summary: MonthSummary;
  people: [PersonProfile, PersonProfile];
  onEditItem: (item: FinanceItem) => void;
  onDeleteItem: (itemId: string) => void;
  onTogglePaid: (itemId: string, monthKey: string) => void;
  onQuickAdd: () => void;
}

type GroupFilter = 'all' | 'entrada' | 'fixo_individual' | 'casal' | 'cartoes_outros';

export const MovementsView: React.FC<MovementsViewProps> = ({
  summary,
  people,
  onEditItem,
  onDeleteItem,
  onTogglePaid,
  onQuickAdd,
}) => {
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [personFilter, setPersonFilter] = useState<'all' | PersonId>('all');

  const filtered = useMemo(() => {
    return summary.resolvedItems.filter((item) => {
      if (personFilter !== 'all') {
        if (item.scope !== 'casal' && item.ownerId !== personFilter) return false;
      }
      if (groupFilter === 'all') return true;
      if (groupFilter === 'entrada') return item.direction === 'entrada';
      if (groupFilter === 'fixo_individual') {
        return item.direction === 'saida' && item.category === 'fixo_individual';
      }
      if (groupFilter === 'casal') return item.direction === 'saida' && item.scope === 'casal';
      // cartoes_outros
      return (
        item.direction === 'saida' &&
        item.scope === 'individual' &&
        item.category !== 'fixo_individual'
      );
    });
  }, [summary.resolvedItems, groupFilter, personFilter]);

  const ownerName = (id: PersonId) => people.find((p) => p.id === id)?.name ?? '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>
              Entradas & Saídas — {formatMonthLabel(summary.monthKey)}
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Itens recorrentes permanecem ativos em todos os meses até você alterá-los.
            </p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onQuickAdd}>
            <Plus size={16} /> Novo Lançamento
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginTop: 16,
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'all' as const, label: 'Tudo' },
              { id: 'entrada' as const, label: 'Entradas' },
              { id: 'fixo_individual' as const, label: 'Fixos Individuais' },
              { id: 'casal' as const, label: 'Gastos do Casal' },
              { id: 'cartoes_outros' as const, label: 'Cartões & Outros' },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`btn btn-sm ${groupFilter === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setGroupFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { id: 'all' as const, label: 'Ambos' },
              { id: 'p1' as const, label: people[0].name },
              { id: 'p2' as const, label: people[1].name },
            ].map((p) => (
              <button
                key={p.id}
                className={`btn btn-sm ${personFilter === p.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPersonFilter(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-scroll">
          <table className="clean-table">
            <thead>
              <tr>
                <th style={{ width: 42 }}>Pago</th>
                <th>Item / Descrição</th>
                <th>Categoria</th>
                <th>Responsável / Rateio</th>
                <th>Frequência</th>
                <th style={{ textAlign: 'right' }}>Valor</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    Nenhum lançamento encontrado para este filtro.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const meta = CATEGORY_META[item.category];
                  return (
                    <tr key={item.id}>
                      <td>
                        <button
                          onClick={() => onTogglePaid(item.id, summary.monthKey)}
                          title="Marcar como pago / recebido"
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 7,
                            border: '1px solid var(--border-strong)',
                            background: item.isPaid ? 'var(--income)' : 'transparent',
                            color: '#fff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          {item.isPaid && <Check size={14} />}
                        </button>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{item.title}</div>
                        {item.description && (
                          <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                            {item.description}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`pill ${item.direction === 'entrada' ? 'pill-income' : 'pill-neutral'}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td>
                        {item.scope === 'casal' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span className="pill pill-rosa" style={{ width: 'fit-content' }}>
                              <Users size={12} /> Casal ({summary.splitPercentP1}%/{summary.splitPercentP2}%)
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {people[0].name}: {formatBRL(item.shareP1)} • {people[1].name}:{' '}
                              {formatBRL(item.shareP2)}
                            </span>
                          </div>
                        ) : (
                          <span className={`pill ${item.ownerId === 'p1' ? 'pill-rosa' : 'pill-azul'}`}>
                            {ownerName(item.ownerId)}
                          </span>
                        )}
                      </td>
                      <td>
                        {item.frequency === 'recurring' ? (
                          <span className="pill pill-provision">
                            <Repeat size={12} /> Recorrente
                          </span>
                        ) : item.installmentLabel ? (
                          <span className="pill pill-azul">Parcela {item.installmentLabel}</span>
                        ) : (
                          <span className="pill pill-neutral">Pontual</span>
                        )}
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          fontWeight: 800,
                          color: item.direction === 'entrada' ? 'var(--income)' : 'var(--expense)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.direction === 'entrada' ? '+' : '-'} {formatBRL(item.resolvedAmount)}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => onEditItem(item)}
                          title="Editar"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => onDeleteItem(item.id)}
                          title="Excluir"
                          style={{ color: 'var(--expense)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
