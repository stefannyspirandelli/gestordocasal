import React, { useState } from 'react';
import { X, Zap } from 'lucide-react';
import type {
  CategoryId,
  FinanceItem,
  FrequencyType,
  ItemDirection,
  ItemScope,
  PersonId,
  PersonProfile,
} from '../types/finance';
import { CATEGORY_META } from '../utils/calculations';
import { formatBRL, generateId } from '../utils/format';

interface QuickEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  people: [PersonProfile, PersonProfile];
  activeUserId: PersonId;
  selectedMonth: string;
  splitPercentP1: number;
  splitPercentP2: number;
  editingItem?: FinanceItem | null;
  onSaveNew: (item: FinanceItem) => void;
  onUpdateExisting: (
    itemId: string,
    updates: { amount: number; title: string; description?: string },
    mode: 'future' | 'single_month' | 'all'
  ) => void;
}

const EXPENSE_CATEGORIES: CategoryId[] = [
  'casal_compartilhado',
  'fixo_individual',
  'cartao_nubank',
  'cartao_inter',
  'cartao_mercado_pago',
  'cartao_havan',
  'estacionamento',
  'acerto_casal',
  'provisao_anual',
  'outro_gasto',
];

const INCOME_CATEGORIES: CategoryId[] = [
  'salario',
  'vale_alimentacao',
  'hora_extra',
  'comissao',
  'renda_extra',
  'outros_recebimentos',
];

export const QuickEntryModal: React.FC<QuickEntryModalProps> = ({
  isOpen,
  onClose,
  people,
  activeUserId,
  selectedMonth,
  splitPercentP1,
  splitPercentP2,
  editingItem,
  onSaveNew,
  onUpdateExisting,
}) => {
  const [direction, setDirection] = useState<ItemDirection>(editingItem?.direction ?? 'saida');
  const [scope, setScope] = useState<ItemScope>(editingItem?.scope ?? 'individual');
  const [ownerId, setOwnerId] = useState<PersonId>(editingItem?.ownerId ?? activeUserId);
  const [category, setCategory] = useState<CategoryId>(editingItem?.category ?? 'cartao_nubank');
  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [amountStr, setAmountStr] = useState(() => {
    if (!editingItem) return '';
    return String(editingItem.monthlyOverrides?.[selectedMonth] ?? editingItem.amount);
  });
  const [frequency, setFrequency] = useState<FrequencyType>(editingItem?.frequency ?? 'one_time');
  const [startMonth, setStartMonth] = useState(editingItem?.startMonth ?? selectedMonth);
  const [installmentsTotal, setInstallmentsTotal] = useState(editingItem?.installmentsTotal ?? 2);
  const [installmentStartNumber, setInstallmentStartNumber] = useState(
    editingItem?.installmentStartNumber ?? 1
  );
  const [isProvisioned, setIsProvisioned] = useState(Boolean(editingItem?.isProvisioned));
  const [editMode, setEditMode] = useState<'future' | 'single_month' | 'all'>(
    editingItem?.frequency === 'recurring' ? 'future' : 'all'
  );

  if (!isOpen) return null;

  const parsedAmount = Number(amountStr.replace(',', '.')) || 0;
  const availableCategories = direction === 'saida' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleDirectionChange = (nextDir: ItemDirection) => {
    setDirection(nextDir);
    if (nextDir === 'entrada') {
      setScope('individual');
      setCategory('salario');
    } else {
      setCategory(scope === 'casal' ? 'casal_compartilhado' : 'cartao_nubank');
    }
  };

  const handleScopeChange = (nextScope: ItemScope) => {
    setScope(nextScope);
    if (nextScope === 'casal' && direction === 'saida') {
      setCategory('casal_compartilhado');
    } else if (nextScope === 'individual' && category === 'casal_compartilhado') {
      setCategory('cartao_nubank');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || parsedAmount <= 0) return;

    if (editingItem) {
      onUpdateExisting(
        editingItem.id,
        {
          amount: parsedAmount,
          title: title.trim(),
          description: description.trim() || undefined,
        },
        editMode
      );
      onClose();
      return;
    }

    const newItem: FinanceItem = {
      id: generateId(direction === 'entrada' ? 'ent' : 'sai'),
      title: title.trim(),
      description: description.trim() || undefined,
      direction,
      scope: direction === 'entrada' ? 'individual' : scope,
      category,
      ownerId,
      amount: parsedAmount,
      frequency,
      startMonth,
      installmentStartNumber: frequency === 'installment' ? installmentStartNumber : undefined,
      installmentsTotal: frequency === 'installment' ? installmentsTotal : undefined,
      isProvisioned: isProvisioned || category === 'provisao_anual',
      createdAt: new Date().toISOString(),
    };

    onSaveNew(newItem);
    onClose();
  };

  const shareP1 = Math.round(parsedAmount * splitPercentP1) / 100;
  const shareP2 = Math.max(0, parsedAmount - shareP1);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: 16 }}>
          <h2 className="card-title" style={{ fontSize: '1.12rem' }}>
            <Zap size={19} color="var(--accent)" />
            {editingItem ? 'Editar Lançamento' : 'Novo Gasto / Lançamento Rápido'}
          </h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!editingItem && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${direction === 'saida' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleDirectionChange('saida')}
              >
                Saída / Gasto
              </button>
              <button
                type="button"
                className={`btn btn-sm ${direction === 'entrada' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleDirectionChange('entrada')}
              >
                Entrada / Ganho
              </button>
            </div>
          )}

          {!editingItem && direction === 'saida' && (
            <div>
              <label className="label">Tipo de Despesa</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${scope === 'individual' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleScopeChange('individual')}
                >
                  Gasto Individual
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${scope === 'casal' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleScopeChange('casal')}
                >
                  Gasto do Casal ({splitPercentP1}%/{splitPercentP2}%)
                </button>
              </div>
            </div>
          )}

          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <label className="label">Descrição / Nome</label>
              <input
                className="input"
                placeholder="Ex.: Mercado, Nubank, Salário..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Valor (R$)</label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                required
              />
            </div>
          </div>

          {!editingItem && (
            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <label className="label">
                  {scope === 'casal' ? 'Registrado / Pago por' : 'Responsável'}
                </label>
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

              <div>
                <label className="label">Categoria</label>
                <select
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                >
                  {availableCategories.map((catId) => (
                    <option key={catId} value={catId}>
                      {CATEGORY_META[catId].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {!editingItem && (
            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <label className="label">Frequência no Ano</label>
                <select
                  className="select"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as FrequencyType)}
                >
                  <option value="one_time">Pontual (somente no mês)</option>
                  <option value="recurring">Fixo Recorrente (todos os meses)</option>
                  <option value="installment">Parcelado / Planejado (Nx)</option>
                </select>
              </div>

              <div>
                <label className="label">Mês Inicial</label>
                <input
                  className="input"
                  type="month"
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {!editingItem && frequency === 'installment' && (
            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <label className="label">Parcela Inicial</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={60}
                  value={installmentStartNumber}
                  onChange={(e) => setInstallmentStartNumber(Number(e.target.value) || 1)}
                />
              </div>
              <div>
                <label className="label">Total de Parcelas</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={60}
                  value={installmentsTotal}
                  onChange={(e) => setInstallmentsTotal(Number(e.target.value) || 1)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="label">Observação (opcional)</label>
            <input
              className="input"
              placeholder="Ex.: Compra planejada para o ano..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {!editingItem && direction === 'saida' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={isProvisioned}
                onChange={(e) => setIsProvisioned(e.target.checked)}
              />
              Destacar como provisão / gasto planejado futuro
            </label>
          )}

          {editingItem && editingItem.frequency === 'recurring' && (
            <div
              style={{
                background: 'var(--bg-subtle)',
                padding: 12,
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
              }}
            >
              <label className="label">Como aplicar esta alteração recorrente?</label>
              <select
                className="select"
                value={editMode}
                onChange={(e) => setEditMode(e.target.value as 'future' | 'single_month' | 'all')}
              >
                <option value="future">Deste mês em diante (mantém meses anteriores intactos)</option>
                <option value="single_month">Somente neste mês</option>
                <option value="all">Alterar desde o início da recorrência</option>
              </select>
            </div>
          )}

          {scope === 'casal' && direction === 'saida' && parsedAmount > 0 && (
            <div
              style={{
                background: 'var(--accent-soft)',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.84rem',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span>
                <strong>{people[0].name}</strong> ({splitPercentP1}%): {formatBRL(shareP1)}
              </span>
              <span>
                <strong>{people[1].name}</strong> ({splitPercentP2}%): {formatBRL(shareP2)}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {editingItem ? 'Salvar Alteração' : 'Salvar Lançamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
