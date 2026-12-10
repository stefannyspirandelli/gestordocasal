export type Gender = 'feminina' | 'masculina';
export type ThemeMode = 'light' | 'dark';
export type AccentPalette = 'rosa' | 'azul' | 'duo';
export type SplitMode = 'proportional' | 'equal' | 'custom';

export type PersonId = 'p1' | 'p2';

export interface PersonProfile {
  id: PersonId;
  name: string;
  gender: Gender;
  preferredTheme: ThemeMode;
  preferredPalette: AccentPalette;
  customSplitPercent: number; // 0-100, used when splitMode === 'custom'
  debitBalance: number; // Valor disponível em conta (débito)
}

export type ItemScope = 'individual' | 'casal';
export type ItemDirection = 'entrada' | 'saida';
export type FrequencyType = 'recurring' | 'one_time' | 'installment';

export type CategoryId =
  | 'salario'
  | 'hora_extra'
  | 'comissao'
  | 'renda_extra'
  | 'vale_alimentacao'
  | 'outros_recebimentos'
  | 'fixo_individual'
  | 'casal_compartilhado'
  | 'cartao_nubank'
  | 'cartao_inter'
  | 'cartao_mercado_pago'
  | 'cartao_havan'
  | 'acerto_casal'
  | 'estacionamento'
  | 'provisao_anual'
  | 'outro_gasto';

export interface FinanceItem {
  id: string;
  title: string;
  description?: string;
  direction: ItemDirection;
  scope: ItemScope;
  category: CategoryId;
  ownerId: PersonId; // quem recebe, quem paga, ou quem registrou o gasto do casal
  amount: number;
  frequency: FrequencyType;
  startMonth: string; // YYYY-MM
  endMonth?: string; // YYYY-MM (inclusivo) para encerrar recorrencia a partir de certo mes
  installmentStartNumber?: number; // ex.: 4 em 4/10
  installmentsTotal?: number; // ex.: 10 em 4/10
  isProvisioned?: boolean; // entra no cálculo de provisões planejadas
  paidByMonth?: Record<string, boolean>;
  monthlyOverrides?: Record<string, number>; // ajuste pontual em um único mês
  createdAt: string;
}

export interface GoalItem {
  id: string;
  title: string;
  scope: ItemScope;
  ownerId?: PersonId;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM
  monthlyTarget: number;
  color: 'rosa' | 'azul' | 'emerald' | 'amber';
  notes?: string;
}

export interface ResolvedMonthItem extends FinanceItem {
  resolvedAmount: number;
  installmentLabel?: string; // e.g., "4/10"
  shareP1: number;
  shareP2: number;
  isPaid: boolean;
}

export interface SuggestionItem {
  id: string;
  tone: 'positive' | 'warning' | 'info';
  title: string;
  description: string;
  actionLabel?: string;
}

export interface PersonMonthBreakdown {
  personId: PersonId;
  entradas: number;
  fixosIndividuais: number;
  casalCota: number;
  cartoesCredito: number;
  outrasSaidas: number;
  saidas: number;
  saldoLiquido: number;
  provisoes: number;
  debitBalance: number;
}

export interface MonthSummary {
  monthKey: string;
  splitPercentP1: number;
  splitPercentP2: number;
  p1: PersonMonthBreakdown;
  p2: PersonMonthBreakdown;
  totalEntradas: number;
  totalSaidas: number;
  totalSaldoLiquido: number;
  totalGastosCasal: number;
  totalProvisoes: number;
  resolvedItems: ResolvedMonthItem[];
  suggestions: SuggestionItem[];
}

export interface CoupleConfig {
  coupleName: string;
  splitMode: SplitMode;
  activeUserId: PersonId;
  annualProvisionReservePercent: number; // % sugerido de provisão mensal sobre entradas
}

export interface AppState {
  config: CoupleConfig;
  people: [PersonProfile, PersonProfile];
  items: FinanceItem[];
  goals: GoalItem[];
  updatedAt: string;
}
