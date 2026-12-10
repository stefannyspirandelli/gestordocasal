export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(safe);
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function getMonthKey(year: number, monthIndex0: number): string {
  const m = String(monthIndex0 + 1).padStart(2, '0');
  return `${year}-${m}`;
}

export function parseMonthKey(monthKey: string): { year: number; monthIndex0: number } {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIndex0 = Math.max(0, Math.min(11, (Number(mStr) || 1) - 1));
  return { year, monthIndex0 };
}

export function formatMonthLabel(monthKey: string, short = false): string {
  const { year, monthIndex0 } = parseMonthKey(monthKey);
  const name = short ? MONTH_SHORT_PT[monthIndex0] : MONTH_NAMES_PT[monthIndex0];
  return `${name} ${year}`;
}

export function monthDiff(startMonth: string, targetMonth: string): number {
  const a = parseMonthKey(startMonth);
  const b = parseMonthKey(targetMonth);
  return (b.year - a.year) * 12 + (b.monthIndex0 - a.monthIndex0);
}

export function addMonths(monthKey: string, delta: number): string {
  const { year, monthIndex0 } = parseMonthKey(monthKey);
  const total = year * 12 + monthIndex0 + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth0 = ((total % 12) + 12) % 12;
  return getMonthKey(nextYear, nextMonth0);
}

export function getYearMonths(year: number): string[] {
  return Array.from({ length: 12 }, (_, idx) => getMonthKey(year, idx));
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
