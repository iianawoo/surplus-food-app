import { Category, ReservationStatus } from '@/api/types';

export const CATEGORIES: { key: Category; label: string; emoji: string }[] = [
  { key: 'BAKERY', label: 'Bakery', emoji: '🥖' },
  { key: 'READY_MEALS', label: 'Meals', emoji: '🍲' },
  { key: 'GROCERIES', label: 'Groceries', emoji: '🥬' },
  { key: 'DESSERTS', label: 'Desserts', emoji: '🍰' },
  { key: 'OTHER', label: 'Other', emoji: '🧺' },
];

export function categoryInfo(c: Category) {
  return CATEGORIES.find((x) => x.key === c) ?? CATEGORIES[4];
}

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export function time(iso: string) {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
}

export function pickupWindow(start: string, end: string) {
  return `${dayLabel(start)}, ${time(start)}–${time(end)}`;
}

export function som(value: number) {
  return `${Math.round(value)} сом`;
}

export function discountPercent(price: number, value: number) {
  if (!value) return 0;
  return Math.round((1 - price / value) * 100);
}

export function distance(km: number | null) {
  if (km == null) return '';
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export const STATUS_LABELS: Record<ReservationStatus, { text: string; color: string; bg: string }> = {
  PENDING_PAYMENT: { text: 'Waiting payment', color: '#8A6D00', bg: '#FFF6D6' },
  RESERVED: { text: 'Reserved', color: '#1B5E20', bg: '#E8F5E9' },
  PICKED_UP: { text: 'Picked up', color: '#37474F', bg: '#ECEFF1' },
  CANCELLED: { text: 'Cancelled', color: '#6B6B6B', bg: '#F1F1F1' },
  NO_SHOW: { text: 'Not collected', color: '#B71C1C', bg: '#FDECEA' },
  EXPIRED: { text: 'Expired', color: '#6B6B6B', bg: '#F1F1F1' },
};
