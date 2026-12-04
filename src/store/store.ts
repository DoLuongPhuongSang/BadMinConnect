// 🏪 Redux Store Configuration - SINGLE SOURCE OF TRUTH
// Central state management for the entire app

import { configureStore } from '@reduxjs/toolkit';
import { authSlice } from './slices/auth.slice';
import { uiSlice } from './slices/ui.slice';
import { slotsSlice } from './slices/slots.slice';

// Combine all slices into root reducer
export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
    slots: slotsSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serializable state check
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Export types for TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export store instance (used by Provider)
export default store;
