export type Category = 'BAKERY' | 'READY_MEALS' | 'GROCERIES' | 'DESSERTS' | 'OTHER';

export type Offer = {
  id: number;
  storeId: number;
  storeName: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm: number | null;
  category: Category;
  description: string | null;
  minValue: number;
  price: number;
  quantityTotal: number;
  quantityLeft: number;
  pickupStart: string;
  pickupEnd: string;
  status: 'ACTIVE' | 'SOLD_OUT' | 'CANCELLED' | 'FINISHED';
  photoUrl: string | null;
};

export type ReservationStatus = 'PENDING_PAYMENT' | 'RESERVED' | 'PICKED_UP' | 'CANCELLED' | 'NO_SHOW' | 'EXPIRED';
export type PaymentMethod = 'AT_PICKUP' | 'ONLINE';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export type Reservation = {
  id: number;
  status: ReservationStatus;
  qrToken: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  offerId: number;
  storeName: string;
  address: string;
  price: number;
  minValue: number;
  category: Category;
  pickupStart: string;
  pickupEnd: string;
  createdAt: string;
};

export type Store = {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  verified: boolean;
};
