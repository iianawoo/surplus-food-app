import { api } from './client';
import { Category, Offer, PaymentMethod, Reservation, Store } from './types';

export const offersApi = {
  nearby: (lat: number, lng: number, radiusKm = 10) =>
    api.get<Offer[]>('/api/offers/nearby', { params: { lat, lng, radiusKm } }).then((r) => r.data),
  one: (id: number, lat?: number, lng?: number) =>
    api.get<Offer>(`/api/offers/${id}`, { params: { lat, lng } }).then((r) => r.data),
  my: () => api.get<Offer[]>('/api/offers/my').then((r) => r.data),
  create: (body: {
    storeId: number;
    category: Category;
    description: string;
    minValue: number;
    price: number;
    quantity: number;
    pickupStart: string;
    pickupEnd: string;
    photo?: string | null;
  }) => api.post<Offer>('/api/offers', body).then((r) => r.data),
};

export const reservationsApi = {
  reserve: (offerId: number, payment: PaymentMethod) =>
    api.post<Reservation>(`/api/offers/${offerId}/reservations`, null, { params: { payment } }).then((r) => r.data),
  my: () => api.get<Reservation[]>('/api/reservations/my').then((r) => r.data),
  cancel: (id: number) => api.delete<Reservation>(`/api/reservations/${id}`).then((r) => r.data),
  confirmPickup: (qrToken: string) =>
    api.post<Reservation>('/api/pickups/confirm', { qrToken }).then((r) => r.data),
};

export const storesApi = {
  my: () => api.get<Store[]>('/api/stores/my').then((r) => r.data),
  create: (body: { name: string; address: string; latitude: number; longitude: number }) =>
    api.post<Store>('/api/stores', body).then((r) => r.data),
};
