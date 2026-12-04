// 🎨 UI Redux Slice - Global UI state management
// Handles theme, loading states, modals, navigation, etc.

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UiState {
  // Theme
  theme: 'light' | 'dark' | 'auto';
  isDarkMode: boolean;

  // Loading states
  globalLoading: boolean;
  loadingMessage: string | null;

  // Navigation
  activeTab: string;
  sidebarOpen: boolean;

  // Modals & overlays
  modalOpen: boolean;
  modalType: string | null;
  modalData: any;

  // Notifications
  notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration: number;
  };

  // Layout
  keyboardVisible: boolean;
  safeAreaInsets: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

const initialState: UiState = {
  theme: 'light',
  isDarkMode: false,
  globalLoading: false,
  loadingMessage: null,
  activeTab: 'home',
  sidebarOpen: false,
  modalOpen: false,
  modalType: null,
  modalData: null,
  notification: {
    show: false,
    type: 'info',
    message: '',
    duration: 3000,
  },
  keyboardVisible: false,
  safeAreaInsets: {
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme management
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'auto'>) => {
      state.theme = action.payload;
      state.isDarkMode = action.payload === 'dark';
    },

    // Loading states
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.globalLoading = action.payload;
      if (!action.payload) {
        state.loadingMessage = null;
      }
    },

    setLoadingMessage: (state, action: PayloadAction<string | null>) => {
      state.loadingMessage = action.payload;
    },

    // Navigation
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },

    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },

    // Modals
    openModal: (state, action: PayloadAction<{ type: string; data?: any }>) => {
      state.modalOpen = true;
      state.modalType = action.payload.type;
      state.modalData = action.payload.data || null;
    },

    closeModal: (state) => {
      state.modalOpen = false;
      state.modalType = null;
      state.modalData = null;
    },

    // Notifications
    showNotification: (state, action: PayloadAction<{
      type?: 'success' | 'error' | 'warning' | 'info';
      message: string;
      duration?: number;
    }>) => {
      state.notification = {
        show: true,
        type: action.payload.type || 'info',
        message: action.payload.message,
        duration: action.payload.duration || 3000,
      };
    },

    hideNotification: (state) => {
      state.notification.show = false;
    },

    // Keyboard
    setKeyboardVisible: (state, action: PayloadAction<boolean>) => {
      state.keyboardVisible = action.payload;
    },

    // Safe area
    setSafeAreaInsets: (state, action: PayloadAction<{
      top: number;
      bottom: number;
      left: number;
      right: number;
    }>) => {
      state.safeAreaInsets = action.payload;
    },
  },
});

// Export actions
export const {
  setTheme,
  setGlobalLoading,
  setLoadingMessage,
  setActiveTab,
  toggleSidebar,
  openModal,
  closeModal,
  showNotification,
  hideNotification,
  setKeyboardVisible,
  setSafeAreaInsets,
} = uiSlice.actions;

// Export slice and reducer
export { uiSlice };
export default uiSlice.reducer;

// Selectors
export const selectUi = (state: { ui: UiState }) => state.ui;
export const selectTheme = (state: { ui: UiState }) => state.ui.theme;
export const selectIsDarkMode = (state: { ui: UiState }) => state.ui.isDarkMode;
export const selectGlobalLoading = (state: { ui: UiState }) => state.ui.globalLoading;
export const selectActiveTab = (state: { ui: UiState }) => state.ui.activeTab;
export const selectModal = (state: { ui: UiState }) => ({
  open: state.ui.modalOpen,
  type: state.ui.modalType,
  data: state.ui.modalData,
});
export const selectNotification = (state: { ui: UiState }) => state.ui.notification;
export const selectSafeAreaInsets = (state: { ui: UiState }) => state.ui.safeAreaInsets;
