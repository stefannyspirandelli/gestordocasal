import type {
  AppState,
  CategoryId,
  FinanceItem,
  MonthSummary,
  PersonId,
  PersonMonthBreakdown,
  ResolvedMonthItem,
  SuggestionItem,
} from '../types/finance';
import { addMonths, formatBRL, formatMonthLabel, generateId, monthDiff } from './format';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  group: 'entrada' | 'fixo_individual' | 'casal' | 'cartao' | 'outros';
  defaultDirection: 'entrada' | 'saida';
  defaultScope: 'individual' | 'casal';
}

export const CATEGORY_META: Record<CategoryId, CategoryMeta> = {
  salario: {
    id: 'salario',
    label: 'Salário',
    group: 'entrada',
    defaultDirection: 'entrada',
    defaultScope: 'individual',
  },
  hora_extra: {
    id: 'hora_extra',
    label: 'Hora Extra',
    group: 'entrada',
    defaultDirection: 'entrada',
    defaultScope: 'individual',
  },
  comissao: {
    id: 'comissao',
    label: 'Comissão',
    group: 'entrada',
    defaultDirection: 'entrada',
    defaultScope: 'individual',
  },
  renda_extra: {
    id: 'renda_extra',
    label: 'Renda Extra',
    group: 'entrada',
    defaultDirection: 'entrada',
    defaultScope: 'individual',
  },
  vale_alimentacao: {
    id: 'vale_alimentacao',
    label: 'Vale-Alimentação',
    group: 'entrada',
    defaultDirection: 'entrada',
    defaultScope: 'individual',
  },
  outros_recebimentos: {
    id: 'outros_recebimentos',
    label: 'Outros Recebimentos',
    group: 'entrada',
    defaultDirection: 'entrada',
    defaultScope: 'individual',
  },
  fixo_individual: {
    id: 'fixo_individual',
    label: 'Gasto Fixo Individual',
    group: 'fixo_individual',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  casal_compartilhado: {
    id: 'casal_compartilhado',
    label: 'Gasto do Casal',
    group: 'casal',
    defaultDirection: 'saida',
    defaultScope: 'casal',
  },
  cartao_nubank: {
    id: 'cartao_nubank',
    label: 'Cartão Nubank',
    group: 'cartao',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  cartao_inter: {
    id: 'cartao_inter',
    label: 'Cartão Inter',
    group: 'cartao',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  cartao_mercado_pago: {
    id: 'cartao_mercado_pago',
    label: 'Cartão Mercado Pago',
    group: 'cartao',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  cartao_havan: {
    id: 'cartao_havan',
    label: 'Cartão Havan',
    group: 'cartao',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  acerto_casal: {
    id: 'acerto_casal',
    label: 'Acerto entre o Casal',
    group: 'outros',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  estacionamento: {
    id: 'estacionamento',
    label: 'Estacionamento',
    group: 'outros',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
  provisao_anual: {
    id: 'provisao_anual',
    label: 'Provisão / Planejado Anual',
    group: 'outros',
    defaultDirection: 'saida',
    defaultScope: 'casal',
  },
  outro_gasto: {
    id: 'outro_gasto',
    label: 'Outro Gasto',
    group: 'outros',
    defaultDirection: 'saida',
    defaultScope: 'individual',
  },
};

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getInstallmentStatus(
  item: FinanceItem,
  monthKey: string
): { active: boolean; label?: string } {
  const diff = monthDiff(item.startMonth, monthKey);
  if (item.frequency === 'one_time') {
    return { active: diff === 0 };
  }
  if (item.frequency === 'recurring') {
    if (diff < 0) return { active: false };
    if (item.endMonth && monthDiff(monthKey, item.endMonth) < 0) {
      return { active: false };
    }
    return { active: true };
  }
  // installment
  const startNo = Math.max(1, item.installmentStartNumber ?? 1);
  const total = Math.max(startNo, item.installmentsTotal ?? 1);
  const remaining = total - startNo + 1;
  if (diff < 0 || diff >= remaining) {
    return { active: false };
  }
  return {
    active: true,
    label: `${startNo + diff}/${total}`,
  };
}

export function getItemAmountForMonth(item: FinanceItem, monthKey: string): number {
  if (item.monthlyOverrides && monthKey in item.monthlyOverrides) {
    return item.monthlyOverrides[monthKey];
  }
  return item.amount;
}

export function computeSplitPercentages(
  state: AppState,
  monthKey: string
): { p1: number; p2: number } {
  const { config, people, items } = state;
  if (config.splitMode === 'equal') {
    return { p1: 50, p2: 50 };
  }
  if (config.splitMode === 'custom') {
    const p1 = Math.max(0, Math.min(100, Math.round(people[0].customSplitPercent)));
    return { p1, p2: 100 - p1 };
  }

  // proportional based on monthly salaries + base earnings
  let inc1 = 0;
  let inc2 = 0;
  for (const item of items) {
    if (item.direction !== 'entrada') continue;
    if (item.category !== 'salario' && item.category !== 'vale_alimentacao') continue;
    const status = getInstallmentStatus(item, monthKey);
    if (!status.active) continue;
    const val = getItemAmountForMonth(item, monthKey);
    if (item.ownerId === 'p1') inc1 += val;
    else inc2 += val;
  }

  const total = inc1 + inc2;
  if (total <= 0) {
    return { p1: 50, p2: 50 };
  }
  const p1 = Math.round((inc1 / total) * 100);
  return { p1, p2: 100 - p1 };
}

function emptyBreakdown(personId: PersonId, debitBalance: number): PersonMonthBreakdown {
  return {
    personId,
    entradas: 0,
    fixosIndividuais: 0,
    casalCota: 0,
    cartoesCredito: 0,
    outrasSaidas: 0,
    saidas: 0,
    saldoLiquido: 0,
    provisoes: 0,
    debitBalance,
  };
}

export function computeMonthSummary(state: AppState, monthKey: string): MonthSummary {
  const { p1: splitPercentP1, p2: splitPercentP2 } = computeSplitPercentages(state, monthKey);
  const p1 = emptyBreakdown('p1', state.people[0].debitBalance);
  const p2 = emptyBreakdown('p2', state.people[1].debitBalance);
  const resolvedItems: ResolvedMonthItem[] = [];

  let totalGastosCasal = 0;
  let plannedProvisions = 0;

  for (const item of state.items) {
    const status = getInstallmentStatus(item, monthKey);
    if (!status.active) continue;

    const resolvedAmount = roundCurrency(getItemAmountForMonth(item, monthKey));
    const isPaid = Boolean(item.paidByMonth?.[monthKey]);

    let shareP1 = 0;
    let shareP2 = 0;

    if (item.scope === 'casal') {
      shareP1 = roundCurrency((resolvedAmount * splitPercentP1) / 100);
      shareP2 = roundCurrency(resolvedAmount - shareP1);
    } else if (item.ownerId === 'p1') {
      shareP1 = resolvedAmount;
    } else {
      shareP2 = resolvedAmount;
    }

    resolvedItems.push({
      ...item,
      resolvedAmount,
      installmentLabel: status.label,
      shareP1,
      shareP2,
      isPaid,
    });

    if (item.direction === 'entrada') {
      p1.entradas = roundCurrency(p1.entradas + shareP1);
      p2.entradas = roundCurrency(p2.entradas + shareP2);
      continue;
    }

    if (item.isProvisioned || item.category === 'provisao_anual') {
      plannedProvisions = roundCurrency(plannedProvisions + resolvedAmount);
      p1.provisoes = roundCurrency(p1.provisoes + shareP1);
      p2.provisoes = roundCurrency(p2.provisoes + shareP2);
    }

    if (item.scope === 'casal') {
      totalGastosCasal = roundCurrency(totalGastosCasal + resolvedAmount);
      p1.casalCota = roundCurrency(p1.casalCota + shareP1);
      p2.casalCota = roundCurrency(p2.casalCota + shareP2);
    } else {
      const target = item.ownerId === 'p1' ? p1 : p2;
      const meta = CATEGORY_META[item.category];
      if (meta.group === 'fixo_individual') {
        target.fixosIndividuais = roundCurrency(target.fixosIndividuais + resolvedAmount);
      } else if (meta.group === 'cartao') {
        target.cartoesCredito = roundCurrency(target.cartoesCredito + resolvedAmount);
      } else {
        target.outrasSaidas = roundCurrency(target.outrasSaidas + resolvedAmount);
      }
    }
  }

  p1.saidas = roundCurrency(
    p1.fixosIndividuais + p1.casalCota + p1.cartoesCredito + p1.outrasSaidas
  );
  p2.saidas = roundCurrency(
    p2.fixosIndividuais + p2.casalCota + p2.cartoesCredito + p2.outrasSaidas
  );
  p1.saldoLiquido = roundCurrency(p1.entradas - p1.saidas);
  p2.saldoLiquido = roundCurrency(p2.entradas - p2.saidas);

  const totalEntradas = roundCurrency(p1.entradas + p2.entradas);
  const totalSaidas = roundCurrency(p1.saidas + p2.saidas);
  const totalSaldoLiquido = roundCurrency(totalEntradas - totalSaidas);

  // Add monthly goals contribution + annual reserve suggestion to provisions
  const goalsMonthlySum = roundCurrency(
    state.goals.reduce((acc, g) => acc + (g.currentAmount < g.targetAmount ? g.monthlyTarget : 0), 0)
  );
  const reserveTarget = roundCurrency(
    (totalEntradas * (state.config.annualProvisionReservePercent || 0)) / 100
  );
  const totalProvisoes = roundCurrency(Math.max(plannedProvisions + goalsMonthlySum, reserveTarget));

  const suggestions = buildSuggestions(state, {
    monthKey,
    p1,
    p2,
    totalEntradas,
    totalSaidas,
    totalSaldoLiquido,
    totalProvisoes,
    goalsMonthlySum,
    resolvedItems,
    splitPercentP1,
    splitPercentP2,
  });

  return {
    monthKey,
    splitPercentP1,
    splitPercentP2,
    p1,
    p2,
    totalEntradas,
    totalSaidas,
    totalSaldoLiquido,
    totalGastosCasal,
    totalProvisoes,
    resolvedItems,
    suggestions,
  };
}

function buildSuggestions(
  state: AppState,
  ctx: {
    monthKey: string;
    p1: PersonMonthBreakdown;
    p2: PersonMonthBreakdown;
    totalEntradas: number;
    totalSaidas: number;
    totalSaldoLiquido: number;
    totalProvisoes: number;
    goalsMonthlySum: number;
    resolvedItems: ResolvedMonthItem[];
    splitPercentP1: number;
    splitPercentP2: number;
  }
): SuggestionItem[] {
  const list: SuggestionItem[] = [];
  const [person1, person2] = state.people;

  if (ctx.p1.saldoLiquido < 0) {
    list.push({
      id: 'sug-p1-deficit',
      tone: 'warning',
      title: `Saldo de ${person1.name} está negativo em ${formatMonthLabel(ctx.monthKey, true)}`,
      description: `${person1.name} fecha o mês em ${formatBRL(ctx.p1.saldoLiquido)}. Vocês podem ajustar o rateio (${ctx.splitPercentP1}%/${ctx.splitPercentP2}%), parcelar faturas ou cobrir com a reserva do casal.`,
    });
  }

  if (ctx.p2.saldoLiquido < 0) {
    list.push({
      id: 'sug-p2-deficit',
      tone: 'warning',
      title: `Saldo de ${person2.name} está negativo em ${formatMonthLabel(ctx.monthKey, true)}`,
      description: `${person2.name} fecha o mês em ${formatBRL(ctx.p2.saldoLiquido)}. Vale revisar os gastos de cartão ou redistribuir despesas fixas.`,
    });
  }

  const totalCards = ctx.p1.cartoesCredito + ctx.p2.cartoesCredito;
  if (ctx.totalSaidas > 0 && totalCards / ctx.totalSaidas >= 0.45) {
    const pct = Math.round((totalCards / ctx.totalSaidas) * 100);
    list.push({
      id: 'sug-cards-weight',
      tone: 'info',
      title: `Cartões representam ${pct}% das saídas do mês`,
      description: `Vocês somam ${formatBRL(totalCards)} em faturas de cartão neste mês. Concentrar compras recorrentes em um único cartão ajuda a controlar o limite e os pontos.`,
    });
  }

  const finishingInstallments = ctx.resolvedItems.filter((item) => {
    if (item.frequency !== 'installment' || !item.installmentLabel) return false;
    const [curr, tot] = item.installmentLabel.split('/').map(Number);
    return tot - curr <= 2;
  });

  if (finishingInstallments.length > 0) {
    const freed = finishingInstallments.reduce((acc, i) => acc + i.resolvedAmount, 0);
    list.push({
      id: 'sug-installments-ending',
      tone: 'positive',
      title: `${finishingInstallments.length} item(ns) parcelado(s) perto da última parcela`,
      description: `Em breve serão liberados ${formatBRL(freed)}/mês no orçamento. Direcione parte desse valor para as metas do casal.`,
    });
  }

  if (ctx.totalSaldoLiquido > ctx.totalProvisoes && ctx.totalSaldoLiquido > 0) {
    const freeAfterProvision = roundCurrency(ctx.totalSaldoLiquido - ctx.totalProvisoes);
    list.push({
      id: 'sug-goals-boost',
      tone: 'positive',
      title: `Sobram ${formatBRL(freeAfterProvision)} além das provisões`,
      description:
        ctx.goalsMonthlySum > 0
          ? `Depois de separar ${formatBRL(ctx.totalProvisoes)} para provisões e metas (${formatBRL(ctx.goalsMonthlySum)}), ainda há folga para acelerar um sonho do casal.`
          : `Você pode criar uma meta ou aumentar a reserva anual com parte desse excedente.`,
    });
  }

  if (list.length === 0) {
    list.push({
      id: 'sug-balanced',
      tone: 'positive',
      title: 'Orçamento equilibrado no mês',
      description: `As entradas cobrem todas as saídas e o rateio (${ctx.splitPercentP1}% / ${ctx.splitPercentP2}%) está ativo para as despesas compartilhadas.`,
    });
  }

  return list;
}

export function updateRecurringFromMonth(
  items: FinanceItem[],
  itemId: string,
  fromMonthKey: string,
  updates: { amount: number; title?: string; description?: string },
  mode: 'future' | 'single_month' | 'all'
): FinanceItem[] {
  const target = items.find((i) => i.id === itemId);
  if (!target) return items;

  if (mode === 'single_month') {
    return items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            monthlyOverrides: {
              ...(item.monthlyOverrides ?? {}),
              [fromMonthKey]: updates.amount,
            },
          }
        : item
    );
  }

  if (mode === 'all' || target.frequency !== 'recurring' || monthDiff(target.startMonth, fromMonthKey) <= 0) {
    return items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            amount: updates.amount,
            title: updates.title ?? item.title,
            description: updates.description ?? item.description,
          }
        : item
    );
  }

  // Split recurring rule: keep past months intact and start updated rule at fromMonthKey
  const previousEnd = addMonths(fromMonthKey, -1);
  const newRule: FinanceItem = {
    ...target,
    id: generateId('rec'),
    amount: updates.amount,
    title: updates.title ?? target.title,
    description: updates.description ?? target.description,
    startMonth: fromMonthKey,
    endMonth: target.endMonth,
    monthlyOverrides: undefined,
    createdAt: new Date().toISOString(),
  };

  return [
    ...items.map((item) => (item.id === itemId ? { ...item, endMonth: previousEnd } : item)),
    newRule,
  ];
}
