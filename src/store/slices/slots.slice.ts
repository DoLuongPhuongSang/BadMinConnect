// 🏓 Slots Redux Slice - Slots and booking state management
// Handles slot listing, booking, filtering, and court data

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SlotsState, Slot, SlotFilters, BookingRequest, BookingResponse } from '@/src/types/slot.types';

// Async thunks for API calls (will be connected to slots service later)
export const fetchSlots = createAsyncThunk(
  'slots/fetchSlots',
  async (filters: SlotFilters = {}, { rejectWithValue }) => {
    try {
      // TODO: Connect to slotsService.list(filters)
      // For now, return mock data
      const mockSlots: Slot[] = [
        {
          id: '1',
          courtId: 'court-1',
          court: {
            id: 'court-1',
            name: 'Sân Cầu Lông Phương Nam',
            address: '123 Nguyễn Văn Linh, Quận 7',
            city: 'TP.HCM',
            district: 'Quận 7',
            rating: 4.5,
            reviewCount: 128,
            facilities: ['parking', 'shower', 'cafe'],
            images: [],
            openingHours: {
              monday: '06:00-22:00',
              tuesday: '06:00-22:00',
              wednesday: '06:00-22:00',
              thursday: '06:00-22:00',
              friday: '06:00-22:00',
              saturday: '06:00-22:00',
              sunday: '06:00-22:00',
            },
            priceRange: {
              min: 100000,
              max: 200000,
              currency: 'VND',
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
          endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
          duration: 60,
          price: 150000,
          currency: 'VND',
          status: 'available',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      return {
        slots: mockSlots,
        pagination: {
          page: 1,
          limit: 20,
          total: mockSlots.length,
          hasMore: false,
        },
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch slots');
    }
  }
);

export const bookSlot = createAsyncThunk(
  'slots/bookSlot',
  async (bookingData: BookingRequest, { rejectWithValue }) => {
    try {
      // TODO: Connect to slotsService.book(bookingData)
      const mockResponse: BookingResponse = {
        bookingId: `booking-${Date.now()}`,
        slot: {} as Slot, // Will be filled by API
        status: 'confirmed',
        paymentUrl: 'https://payment.example.com/mock',
      };

      return mockResponse;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Booking failed');
    }
  }
);

const initialState: SlotsState = {
  items: [],
  selectedSlot: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: false,
  },
  isLoading: false,
  error: null,
};

const slotsSlice = createSlice({
  name: 'slots',
  initialState,
  reducers: {
    // Synchronous actions
    setSelectedSlot: (state, action: PayloadAction<Slot | null>) => {
      state.selectedSlot = action.payload;
    },

    updateFilters: (state, action: PayloadAction<Partial<SlotFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1; // Reset to first page when filters change
    },

    clearFilters: (state) => {
      state.filters = {};
      state.pagination.page = 1;
    },

    setPagination: (state, action: PayloadAction<Partial<SlotsState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },

    clearError: (state) => {
      state.error = null;
    },

    // Update slot status (for real-time updates)
    updateSlotStatus: (state, action: PayloadAction<{ slotId: string; status: Slot['status'] }>) => {
      const { slotId, status } = action.payload;
      const slotIndex = state.items.findIndex(slot => slot.id === slotId);
      if (slotIndex !== -1) {
        state.items[slotIndex].status = status;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch slots async thunk
    builder
      .addCase(fetchSlots.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSlots.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.slots;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchSlots.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Book slot async thunk
      .addCase(bookSlot.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(bookSlot.fulfilled, (state, action) => {
        state.isLoading = false;
        // Update slot status to booked
        if (state.selectedSlot) {
          const slotIndex = state.items.findIndex(slot => slot.id === state.selectedSlot!.id);
          if (slotIndex !== -1) {
            state.items[slotIndex].status = 'booked';
            state.items[slotIndex].bookedBy = 'current-user'; // TODO: Get from auth
            state.items[slotIndex].bookedAt = new Date().toISOString();
          }
        }
        state.error = null;
      })
      .addCase(bookSlot.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  setSelectedSlot,
  updateFilters,
  clearFilters,
  setPagination,
  clearError,
  updateSlotStatus,
} = slotsSlice.actions;

// Export slice and reducer
export { slotsSlice };
export default slotsSlice.reducer;

// Selectors
export const selectSlots = (state: { slots: SlotsState }) => state.slots;
export const selectSlotsItems = (state: { slots: SlotsState }) => state.slots.items;
export const selectSelectedSlot = (state: { slots: SlotsState }) => state.slots.selectedSlot;
export const selectSlotsFilters = (state: { slots: SlotsState }) => state.slots.filters;
export const selectSlotsPagination = (state: { slots: SlotsState }) => state.slots.pagination;
export const selectSlotsLoading = (state: { slots: SlotsState }) => state.slots.isLoading;
export const selectSlotsError = (state: { slots: SlotsState }) => state.slots.error;

// Computed selectors
export const selectAvailableSlots = (state: { slots: SlotsState }) =>
  state.slots.items.filter(slot => slot.status === 'available');

export const selectBookedSlots = (state: { slots: SlotsState }) =>
  state.slots.items.filter(slot => slot.status === 'booked');

export const selectSlotsByCourt = (courtId: string) => (state: { slots: SlotsState }) =>
  state.slots.items.filter(slot => slot.courtId === courtId);
