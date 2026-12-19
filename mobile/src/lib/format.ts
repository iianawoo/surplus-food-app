import { Category } from '@/api/types';
import { IconName } from '@/components/ui';
import { Dict } from '@/i18n/ru';

export const CATEGORY_KEYS: Category[] = ['BAKERY', 'READY_MEALS', 'GROCERIES', 'DESSERTS', 'OTHER'];

export const CATEGORY_STYLE: Record<Category, { icon: IconName; gradient: [string, string] }> = {
  BAKERY: { icon: 'baguette', gradient: ['#F7B95A', '#E07F24'] },
  READY_MEALS: { icon: 'pot-steam', gradient: ['#E8892B', '#9C3A1C'] },
  GROCERIES: { icon: 'carrot', gradient: ['#8FCB7A', '#3F8F4A'] },
  DESSERTS: { icon: 'cupcake', gradient: ['#F2A7A0', '#C2566A'] },
  OTHER: { icon: 'basket', gradient: ['#F6D27A', '#D99A1E'] },
};

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export function time(iso: string) {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function dayLabel(iso: string, t: Dict) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return t.today;
  if (d.toDateString() === tomorrow.toDateString()) return t.tomorrow;
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
}

export function pickupWindow(start: string, end: string, t: Dict) {
  return `${dayLabel(start, t)}, ${time(start)}–${time(end)}`;
}

// "in 1 h 20 min" / "now" / "ended"
export function countdown(start: string, end: string, t: Dict) {
  const now = Date.now();
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (now > e) return t.ended;
  if (now >= s) return t.now;
  const mins = Math.round((s - now) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${t.in} ${h > 0 ? `${h} ${t.h} ` : ''}${m} ${t.min}`.trim();
}

export function som(value: number, t: Dict) {
  return `${Math.round(value)} ${t.som}`;
}

export function discountPercent(price: number, value: number) {
  if (!value) return 0;
  return Math.round((1 - price / value) * 100);
}

export function distance(km: number | null, t: Dict) {
  if (km == null) return '';
  return km < 1 ? `${Math.round(km * 1000)} ${t.m}` : `${km.toFixed(1)} ${t.km}`;
}

export const STATUS_COLORS = {
  PENDING_PAYMENT: { color: '#8A6400', bg: '#FFF5D6' },
  RESERVED: { color: '#0E7C3E', bg: '#E3F6EA' },
  PICKED_UP: { color: '#4B4563', bg: '#EFEDF5' },
  CANCELLED: { color: '#7A7489', bg: '#F2F0F5' },
  NO_SHOW: { color: '#C2203A', bg: '#FDE8EB' },
  EXPIRED: { color: '#7A7489', bg: '#F2F0F5' },
} as const;
