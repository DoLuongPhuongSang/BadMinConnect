// 🏓 Slots Service - API calls for slot and court operations
// Handles slot booking, court management, search, and filtering

import { client } from './client';
import {
  Slot,
  Court,
  SlotFilters,
  CourtFilters,
  BookingRequest,
  BookingResponse,
  SlotsListResponse,
  CourtsListResponse,
} from '@/src/types/slot.types';

// Slots endpoints
export const slotsEndpoints = {
  list: '/slots',
  create: '/slots',
  getById: (id: string) => `/slots/${id}`,
  update: (id: string) => `/slots/${id}`,
  delete: (id: string) => `/slots/${id}`,
  book: (id: string) => `/slots/${id}/book`,
  cancelBooking: (id: string) => `/slots/${id}/cancel`,
  getUserBookings: '/slots/bookings',
  getAvailableSlots: '/slots/available',
} as const;

// Courts endpoints
export const courtsEndpoints = {
  list: '/courts',
  create: '/courts',
  getById: (id: string) => `/courts/${id}`,
  update: (id: string) => `/courts/${id}`,
  delete: (id: string) => `/courts/${id}`,
  getSlots: (id: string) => `/courts/${id}/slots`,
  addSlots: (id: string) => `/courts/${id}/slots`,
} as const;

export const slotsService = {
  /**
   * Get slots list with filters
   */
  async getSlots(filters: SlotFilters = {}): Promise<SlotsListResponse> {
    // Build query parameters
    const params = new URLSearchParams();

    if (filters.date) params.append('date', filters.date);
    if (filters.startTime) params.append('startTime', filters.startTime);
    if (filters.endTime) params.append('endTime', filters.endTime);
    if (filters.courtId) params.append('courtId', filters.courtId);
    if (filters.priceMin) params.append('priceMin', filters.priceMin.toString());
    if (filters.priceMax) params.append('priceMax', filters.priceMax.toString());
    if (filters.facilities) params.append('facilities', filters.facilities.join(','));
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const queryString = params.toString();
    const url = queryString ? `${slotsEndpoints.list}?${queryString}` : slotsEndpoints.list;

    const response = await client.get<SlotsListResponse>(url);
    return response.data;
  },

  /**
   * Get single slot by ID
   */
  async getSlotById(id: string): Promise<Slot> {
    const response = await client.get<Slot>(slotsEndpoints.getById(id));
    return response.data;
  },

  /**
   * Create new slot (for court owners)
   */
  async createSlot(slotData: Partial<Slot>): Promise<Slot> {
    const response = await client.post<Slot>(slotsEndpoints.create, slotData);
    return response.data;
  },

  /**
   * Update slot (for court owners)
   */
  async updateSlot(id: string, slotData: Partial<Slot>): Promise<Slot> {
    const response = await client.put<Slot>(slotsEndpoints.update(id), slotData);
    return response.data;
  },

  /**
   * Delete slot (for court owners)
   */
  async deleteSlot(id: string): Promise<void> {
    await client.delete(slotsEndpoints.delete(id));
  },

  /**
   * Book a slot
   */
  async bookSlot(bookingData: BookingRequest): Promise<BookingResponse> {
    const response = await client.post<BookingResponse>(
      slotsEndpoints.book(bookingData.slotId),
      bookingData
    );
    return response.data;
  },

  /**
   * Cancel slot booking
   */
  async cancelBooking(slotId: string): Promise<{ message: string }> {
    const response = await client.post<{ message: string }>(slotsEndpoints.cancelBooking(slotId));
    return response.data;
  },

  /**
   * Get user's bookings
   */
  async getUserBookings(): Promise<Slot[]> {
    const response = await client.get<Slot[]>(slotsEndpoints.getUserBookings);
    return response.data;
  },

  /**
   * Get available slots for a date range
   */
  async getAvailableSlots(
    courtId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<Slot[]> {
    const params = new URLSearchParams();
    if (courtId) params.append('courtId', courtId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const queryString = params.toString();
    const url = queryString
      ? `${slotsEndpoints.getAvailableSlots}?${queryString}`
      : slotsEndpoints.getAvailableSlots;

    const response = await client.get<Slot[]>(url);
    return response.data;
  },
};

export const courtsService = {
  /**
   * Get courts list with filters
   */
  async getCourts(filters: CourtFilters = {}): Promise<CourtsListResponse> {
    const params = new URLSearchParams();

    if (filters.city) params.append('city', filters.city);
    if (filters.district) params.append('district', filters.district);
    if (filters.rating) params.append('rating', filters.rating.toString());
    if (filters.facilities) params.append('facilities', filters.facilities.join(','));
    if (filters.priceRange) {
      params.append('minPrice', filters.priceRange.min.toString());
      params.append('maxPrice', filters.priceRange.max.toString());
    }
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const queryString = params.toString();
    const url = queryString ? `${courtsEndpoints.list}?${queryString}` : courtsEndpoints.list;

    const response = await client.get<CourtsListResponse>(url);
    return response.data;
  },

  /**
   * Get single court by ID
   */
  async getCourtById(id: string): Promise<Court> {
    const response = await client.get<Court>(courtsEndpoints.getById(id));
    return response.data;
  },

  /**
   * Create new court (for court owners)
   */
  async createCourt(courtData: Partial<Court>): Promise<Court> {
    const response = await client.post<Court>(courtsEndpoints.create, courtData);
    return response.data;
  },

  /**
   * Update court (for court owners)
   */
  async updateCourt(id: string, courtData: Partial<Court>): Promise<Court> {
    const response = await client.put<Court>(courtsEndpoints.update(id), courtData);
    return response.data;
  },

  /**
   * Delete court (for court owners)
   */
  async deleteCourt(id: string): Promise<void> {
    await client.delete(courtsEndpoints.delete(id));
  },

  /**
   * Get slots for a specific court
   */
  async getCourtSlots(
    courtId: string,
    date?: string,
    status?: string
  ): Promise<Slot[]> {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (status) params.append('status', status);

    const queryString = params.toString();
    const url = queryString
      ? `${courtsEndpoints.getSlots(courtId)}?${queryString}`
      : courtsEndpoints.getSlots(courtId);

    const response = await client.get<Slot[]>(url);
    return response.data;
  },

  /**
   * Add slots to a court (bulk operation)
   */
  async addCourtSlots(courtId: string, slotsData: Partial<Slot>[]): Promise<Slot[]> {
    const response = await client.post<Slot[]>(courtsEndpoints.addSlots(courtId), {
      slots: slotsData,
    });
    return response.data;
  },
};

// Export combined services
export const apiServices = {
  slots: slotsService,
  courts: courtsService,
  auth: () => import('./auth.service').then(m => m.authService),
};

// Export defaults
export default slotsService;
