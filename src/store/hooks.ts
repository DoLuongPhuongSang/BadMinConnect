// 🎣 Typed Redux Hooks - Type-safe useDispatch and useSelector
// Provides strongly typed hooks for the entire application

import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './store';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Auth hooks
export const useAuth = () => {
  const auth = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  return {
    ...auth,
    dispatch,
  } as const;
};

// UI hooks
export const useUI = () => {
  const ui = useAppSelector((state) => state.ui);
  const dispatch = useAppDispatch();

  return {
    ...ui,
    dispatch,
  } as const;
};

// Slots hooks
export const useSlots = () => {
  const slots = useAppSelector((state) => state.slots);
  const dispatch = useAppDispatch();

  return {
    ...slots,
    dispatch,
  } as const;
};

// Combined hooks for common use cases
export const useAppState = () => {
  const auth = useAppSelector((state) => state.auth);
  const ui = useAppSelector((state) => state.ui);
  const slots = useAppSelector((state) => state.slots);
  const dispatch = useAppDispatch();

  return {
    auth,
    ui,
    slots,
    dispatch,
    isAuthenticated: auth.isAuthenticated ?? false,
    isLoading: (auth.isLoading ?? false) || (ui.globalLoading ?? false) || (slots.isLoading ?? false),
  } as const;
};
