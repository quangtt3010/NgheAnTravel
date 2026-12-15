export interface RouteFromVinh {
  km: number;
  minutes: number;
}

export interface SourceInfo {
  label: string;
  url: string;
}

export interface Destination {
  id: string;
  name: string;
  region: string;
  category: string;
  icon: string;
  rating: number;
  duration: string;
  priceFrom: number;
  lat: number;
  lng: number;
  description: string;
  highlights: string[];
  tips: string[];
  ratingBasis?: string;
  priceUpdatedAt?: string;
  priceNote?: string;
  priceConfidence?: 'low' | 'medium' | 'high';
  routeFromVinh?: RouteFromVinh | null;
  routeBasis?: string;
  bestTime?: string;
  caveat?: string;
  sources?: SourceInfo[];
  verifiedAt?: string;
}

export interface Food {
  name: string;
  area: string;
  note: string;
  sourceNote: string;
}

export interface ItineraryDay {
  day: string;
  title: string;
  routeNote: string;
  detail: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'done' | 'cancelled';

export interface Booking {
  id: string;
  createdAt: string;
  status: BookingStatus;
  name: string;
  email: string;
  phone: string;
  destinationId: string;
  date: string;
  guests: number;
  note: string;
}

export interface ContactMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  message: string;
  destinationId?: string;
  rating?: number;
  travelDate?: string;
  wouldReturn?: string;
}
