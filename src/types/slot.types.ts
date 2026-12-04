// 🏓 Slot Types - TypeScript interfaces for badminton slots

export interface Court {
  id: string;
  name: string;
  address: string;
  city: string;
  district: string;
  latitude?: number;
  longitude?: number;
  rating: number;
  reviewCount: number;
  facilities: string[];
  images: string[];
  description?: string;
  contactPhone?: string;
  contactEmail?: string;
  openingHours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Slot {
  id: string;
  courtId: string;
  court: Court;
  startTime: string; // ISO date string
  endTime: string;   // ISO date string
  duration: number;  // minutes
  price: number;
  currency: string;
  status: 'available' | 'booked' | 'expired' | 'cancelled' | 'maintenance';
  bookedBy?: string; // user ID
  bookedAt?: string; // ISO date string
  notes?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  createdAt: string;
  updatedAt: string;
}

export interface BookingRequest {
  slotId: string;
  notes?: string;
}

export interface BookingResponse {
  bookingId: string;
  slot: Slot;
  status: 'confirmed' | 'pending' | 'failed';
  paymentUrl?: string;
}

export interface SlotsState {
  items: Slot[];
  selectedSlot: Slot | null;
  filters: SlotFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  isLoading: boolean;
  error: string | null;
}

export interface SlotFilters {
  date?: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  courtId?: string;
  priceMin?: number;
  priceMax?: number;
  facilities?: string[];
  location?: {
    latitude: number;
    longitude: number;
    radius: number; // km
  };
  sortBy?: 'price' | 'rating' | 'distance' | 'time';
  sortOrder?: 'asc' | 'desc';
}

export interface CourtFilters {
  city?: string;
  district?: string;
  rating?: number;
  facilities?: string[];
  priceRange?: {
    min: number;
    max: number;
  };
  sortBy?: 'rating' | 'distance' | 'price';
  sortOrder?: 'asc' | 'desc';
}

export interface SlotsListResponse {
  slots: Slot[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface CourtsListResponse {
  courts: Court[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
