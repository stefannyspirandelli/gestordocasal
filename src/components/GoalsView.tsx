import React, { useState } from 'react';
import { PiggyBank, Plus, Target, Trash2 } from 'lucide-react';
import type { GoalItem, ItemScope, PersonId, PersonProfile } from '../types/finance';
import { formatBRL, formatMonthLabel, generateId } from '../utils/format';

interface GoalsViewProps {
  goals: GoalItem[];
  people: [PersonProfile, PersonProfile];
  onAddGoal: (goal: GoalItem) => void;
  onContributeGoal: (goalId: string, amount: number) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  people,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [scope, setScope] = useState<ItemScope>('casal');
  const [ownerId, setOwnerId] = useState<PersonId>('p1');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [monthlyTarget, setMonthlyTarget] = useState('');
  const [targetDate, setTargetDate] = useState('2027-12');
  const [color, setColor] = useState<GoalItem['color']>('rosa');
  const [notes, setNotes] = useState('');

  const [contribId, setContribId] = useState<string | null>(null);
  const [contribVal, setContribVal] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount.replace(',', '.')) || 0;
    const current = Number(currentAmount.replace(',', '.')) || 0;
    const monthly = Number(monthlyTarget.replace(',', '.')) || 0;
    if (!title.trim() || target <= 0) return;

    onAddGoal({
      id: generateId('goal'),
      title: title.trim(),
      scope,
      ownerId: scope === 'individual' ? ownerId : undefined,
      targetAmount: target,
      currentAmount: current,
      targetDate,
      monthlyTarget: monthly > 0 ? monthly : Math.ceil(Math.max(0, target - current) / 12),
      color,
      notes: notes.trim() || undefined,
    });

    setTitle('');
    setTargetAmount('');
    setCurrentAmount('0');
    setMonthlyTarget('');
    setNotes('');
    setShowForm(false);
  };

  const handleContribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contribId) return;
    const val = Number(contribVal.replace(',', '.')) || 0;
    if (val <= 0) return;
    onContributeGoal(contribId, val);
    setContribId(null);
    setContribVal('');
  };

  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const totalSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  const totalMonthly = goals.reduce((acc, g) => acc + g.monthlyTarget, 0);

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
              <Target size={21} color="var(--accent)" />
              Metas & Sonhos do Casal
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Acompanhe objetivos compartilhados ou individuais e faça aportes rápidos.
            </p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm((s) => !s)}>
            <Plus size={16} /> Nova Meta
          </button>
        </div>

        <div className="grid-3" style={{ marginTop: 16 }}>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              ACUMULADO NAS METAS
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--income)', marginTop: 4 }}>
              {formatBRL(totalSaved)}
            </div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              OBJETIVO TOTAL
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 4 }}>
              {formatBRL(totalTarget)}
            </div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 14 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              APORTE MENSAL SUGERIDO
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--provision)', marginTop: 4 }}>
              {formatBRL(totalMonthly)}/mês
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="card-title">Cadastrar Nova Meta</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <label className="label">Nome da Meta</label>
              <input
                className="input"
                placeholder="Ex.: Casamento, Viagem, Trocar de carro..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Escopo</label>
              <select className="select" value={scope} onChange={(e) => setScope(e.target.value as ItemScope)}>
                <option value="casal">Meta do Casal</option>
                <option value="individual">Meta Individual</option>
              </select>
            </div>
          </div>

          <div className="grid-3" style={{ gap: 12 }}>
            <div>
              <label className="label">Valor Alvo (R$)</label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="1"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Já Guardado (R$)</label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="0"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Aporte Mensal (R$)</label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="0"
                placeholder="Automático"
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-3" style={{ gap: 12 }}>
            <div>
              <label className="label">Prazo Desejado</label>
              <input
                className="input"
                type="month"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Cor do Card</label>
              <select
                className="select"
                value={color}
                onChange={(e) => setColor(e.target.value as GoalItem['color'])}
              >
                <option value="rosa">Rosa Vibrante</option>
                <option value="azul">Azul Energético</option>
                <option value="emerald">Verde Esmeralda</option>
                <option value="amber">Âmbar</option>
              </select>
            </div>
            {scope === 'individual' && (
              <div>
                <label className="label">Responsável</label>
                <select
                  className="select"
                  value={ownerId}
                  onChange={(e) => setOwnerId(e.target.value as PersonId)}
                >
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="label">Observações</label>
            <input
              className="input"
              placeholder="Detalhes da meta..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Salvar Meta
            </button>
          </div>
        </form>
      )}

      <div className="grid-3">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100));
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
          const barColor =
            goal.color === 'azul'
              ? '#2563eb'
              : goal.color === 'emerald'
              ? '#10b981'
              : goal.color === 'amber'
              ? '#f59e0b'
              : '#ec4899';

          return (
            <div className="card" key={goal.id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <span className={`pill ${goal.color === 'azul' ? 'pill-azul' : 'pill-rosa'}`}>
                    {goal.scope === 'casal'
                      ? 'Casal'
                      : people.find((p) => p.id === goal.ownerId)?.name ?? 'Individual'}
                  </span>
                  <h3 style={{ margin: '8px 0 2px', fontSize: '1.05rem', fontWeight: 800 }}>
                    {goal.title}
                  </h3>
                  {goal.notes && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{goal.notes}</div>
                  )}
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => onDeleteGoal(goal.id)}
                  title="Excluir meta"
                  style={{ color: 'var(--expense)' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
                  <strong>{formatBRL(goal.currentAmount)}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>de {formatBRL(goal.targetAmount)}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.76rem',
                    color: 'var(--text-secondary)',
                    marginTop: 6,
                  }}
                >
                  <span>{pct}% concluído</span>
                  <span>Faltam {formatBRL(remaining)}</span>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '9px 12px',
                  fontSize: '0.8rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>Prazo: {formatMonthLabel(goal.targetDate, true)}</span>
                <strong>Aporte: {formatBRL(goal.monthlyTarget)}/mês</strong>
              </div>

              {contribId === goal.id ? (
                <form onSubmit={handleContribute} style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input"
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="Valor R$"
                    value={contribVal}
                    onChange={(e) => setContribVal(e.target.value)}
                    autoFocus
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    OK
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setContribId(null)}
                  >
                    X
                  </button>
                </form>
              ) : (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setContribId(goal.id)}
                  style={{ width: '100%' }}
                >
                  <PiggyBank size={15} /> + Aportar na Meta
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
