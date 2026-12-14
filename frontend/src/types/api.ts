import type { Booking, BookingStatus, ContactMessage, Destination } from './domain';

export interface BookingPayload {
  name: string;
  email: string;
  phone: string;
  destinationId: string;
  date: string;
  guests: number;
  note: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

export interface AdminStats {
  bookings: number;
  messages: number;
  pending: number;
}

export interface ApiErrorBody {
  error?: string;
  errors?: string[];
}

export interface DestinationListResponse {
  count: number;
  data: Destination[];
}

export interface CreateBookingResponse {
  ok: true;
  message: string;
  booking: Booking;
}

export interface CreateMessageResponse {
  ok: true;
  message: string;
  contact: ContactMessage;
}

export interface LoginResponse {
  ok: true;
  token: string;
}

export type { BookingStatus };
