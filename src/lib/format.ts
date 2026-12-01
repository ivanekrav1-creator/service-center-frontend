import type { OrderStatus, Role } from '../api/types';

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Администратор',
  OPERATOR: 'Оператор',
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  IN_PROGRESS: 'В работе',
  COMPLETED: 'Завершён',
};

const moneyFmt = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const money = (n: number) => moneyFmt.format(n ?? 0);

export const fmtDate = (d?: string | null) => (d ? d.split('-').reverse().join('.') : '—');

/** Сегодняшняя дата в локальной тайм-зоне, формат YYYY-MM-DD */
export function todayISO(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
