# ✅ BadMinConnect - Restructuring Execution Checklist

**Start Date**: [TO BE FILLED]  
**Target Completion**: [TO BE FILLED]  
**Lead**: [Team Lead Name]  
**Status**: 🟡 READY FOR EXECUTION

---

## 📋 Phase 1: Backup & Preparation

### 1.1 Git Setup
- [ ] Ensure all uncommitted changes are committed
- [ ] `git status` - verify clean working directory
- [ ] `git checkout -b restructure/unified-architecture`
  - Create backup branch: `git branch backup/before-restructure`
  - Tag current state: `git tag v1.0-before-restructure`
- [ ] Verify branch: `git branch -a`

### 1.2 Create Project Folders
```bash
# Create new structure (in root directory)
mkdir -p src/components/common
mkdir -p src/components/ui
mkdir -p src/components/features
mkdir -p src/api
mkdir -p src/services
mkdir -p src/store/slices
mkdir -p src/hooks
mkdir -p src/types
mkdir -p src/utils
mkdir -p src/styles
mkdir -p src/assets/fonts/arimo
mkdir -p src/assets/images/icons
mkdir -p src/assets/images/backgrounds
```

- [ ] Folders created
- [ ] Verified with `tree -L 3 src/`

### 1.3 Backup Critical Files
```bash
# Copy important files for reference
cp -r BadMinConnect ./BACKUP_BadMinConnect_v1
cp -r src ./BACKUP_src_old
cp -r store ./BACKUP_store_old
```

- [ ] Backups created
- [ ] Located in project root

---

## 📦 Phase 2: Consolidate Styles & Theme

### 2.1 Create Unified Theme
**File**: `src/styles/theme.ts`

- [ ] Copy color constants from:
  - `root/constants/theme.ts` (primary, secondary, etc.)
  - `root/src/styles/colors.ts` (AppColors)
  - `BadMinConnect/constants/theme.ts` (theme object)

- [ ] Create unified palette:
  ```typescript
  export const COLORS = {
    primary: '#16A34A',
    secondary: '#1B4332',
    tertiary: '#95E061',
    background: '#F6F8F7',
    surface: '#FFFFFF',
    text: {
      primary: '#171717',
      secondary: '#737373',
      disabled: '#A1A1AF',
    },
    border: '#E6E9E7',
    error: '#FB2C36',
    success: '#22C55E',
    warning: '#F59E0B',
  };
  ```

- [ ] File created & tested
- [ ] All colors used in BadMinConnect Home page present
- [ ] Commit: `git add src/styles/ && git commit -m "feat: create unified theme colors"`

### 2.2 Create Typography System
**File**: `src/styles/typography.ts`

- [ ] Define font sizes:
  ```typescript
  export const TYPOGRAPHY = {
    h1: { fontSize: 32, fontWeight: '700', lineHeight: 40 },
    h2: { fontSize: 24, fontWeight: '700', lineHeight: 32 },
    h3: { fontSize: 20, fontWeight: '600', lineHeight: 28 },
    body1: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
    body2: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
    caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  };
  ```

- [ ] File created
- [ ] Commit: `git add src/styles/typography.ts && git commit -m "feat: create typography system"`

### 2.3 Create Spacing System
**File**: `src/styles/spacing.ts`

- [ ] Define spacing scale:
  ```typescript
  export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  };
  ```

- [ ] File created
- [ ] Commit: `git add src/styles/spacing.ts && git commit -m "feat: create spacing constants"`

### 2.4 Export Theme Index
**File**: `src/styles/index.ts`

- [ ] Create barrel export:
  ```typescript
  export * from './colors';
  export * from './typography';
  export * from './spacing';
  export * from './theme';
  ```

- [ ] File created
- [ ] Test imports work: `import { COLORS, TYPOGRAPHY } from '@/src/styles'`

---

## 🎨 Phase 3: Migrate Common Components

### 3.1 Create Base Button Component
**File**: `src/components/common/Button.tsx`

- [ ] Migrate from `src/components/AppButton.jsx`
- [ ] Convert to TypeScript with proper interfaces
- [ ] Update to use unified theme (COLORS, TYPOGRAPHY)
- [ ] Test with BadMinConnect home page

```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
}
```

- [ ] Component created & tested
- [ ] Used in at least 2 screens
- [ ] Commit: `git add src/components/common/Button.tsx && git commit -m "feat: create unified Button component"`

### 3.2 Create Base Text Component
**File**: `src/components/common/Text.tsx`

- [ ] Migrate from `src/components/AppText.jsx` or `BadMinConnect/components/ThemedText.tsx`
- [ ] Support typography variants (h1, h2, body1, etc.)
- [ ] Use theme colors

```typescript
interface TextProps {
  variant?: keyof typeof TYPOGRAPHY;
  color?: keyof typeof COLORS;
  children: React.ReactNode;
}
```

- [ ] Component created & tested
- [ ] Commit: `git add src/components/common/Text.tsx && git commit -m "feat: create unified Text component"`

### 3.3 Create Base Input Component
**File**: `src/components/common/Input.tsx`

- [ ] Migrate from `src/components/AppTextInput.jsx`
- [ ] Support placeholder, label, error states
- [ ] Theme-aware styling

- [ ] Component created
- [ ] Commit: `git add src/components/common/Input.tsx && git commit -m "feat: create unified Input component"`

### 3.4 Migrate Header Component
**File**: `src/components/common/Header.tsx`

- [ ] Copy from `BadMinConnect/components/header.tsx`
- [ ] Update theme imports
- [ ] Make notification badge count optional

- [ ] Component migrated
- [ ] Commit: `git add src/components/common/Header.tsx && git commit -m "feat: migrate Header component to src/"`

### 3.5 Create SafeView Wrapper
**File**: `src/components/common/SafeView.tsx`

- [ ] Migrate from `src/components/AppSafeView.jsx`
- [ ] Add SafeAreaView wrapper with proper insets

- [ ] Component created
- [ ] Commit: `git add src/components/common/SafeView.tsx && git commit -m "feat: create SafeView wrapper component"`

### 3.6 Create Component Barrel Export
**File**: `src/components/index.ts`

```typescript
export { Button } from './common/Button';
export { Text } from './common/Text';
export { Input } from './common/Input';
export { Header } from './common/Header';
export { SafeView } from './common/SafeView';
```

- [ ] Barrel export created
- [ ] Test imports: `import { Button, Text } from '@/src/components'`

---

## 🅰️ Phase 4: Setup Fonts

### 4.1 Organize Font Files
```bash
# Copy fonts to unified location
cp BadMinConnect/assets/images/* src/assets/fonts/  # If any
# Keep Arimo (primary), add Montserrat, Roboto as fallback
```

- [ ] Fonts organized in `src/assets/fonts/`
- [ ] Directory structure clear

### 4.2 Create Font Loading Module
**File**: `src/assets/fonts/index.ts`

```typescript
export const FONTS = {
  'Arimo-Regular': require('./arimo/Arimo-Regular.ttf'),
  'Arimo-Bold': require('./arimo/Arimo-Bold.ttf'),
  'Montserrat-Bold': require('./montserrat/Montserrat-Bold.ttf'),
  'Roboto-Regular': require('./roboto/Roboto-Regular.ttf'),
};
```

- [ ] Font loader created
- [ ] All font files accessible

### 4.3 Update Root Layout
**File**: `app/_layout.tsx`

```typescript
import { useFonts } from 'expo-font';
import { FONTS } from '@/src/assets/fonts';

export default function RootLayout() {
  const [fontsLoaded] = useFonts(FONTS);
  
  if (!fontsLoaded) {
    return <ActivityIndicator size="large" />;
  }
  
  return <Slot />;
}
```

- [ ] Root layout updated
- [ ] Fonts load correctly on app start
- [ ] Test: Run app and check no font warnings

---

## 🏪 Phase 5: Setup Redux Store

### 5.1 Create Redux Configuration
**File**: `src/store/store.ts`

```typescript
import { configureStore, combineSlices } from '@reduxjs/toolkit';
import { authSlice } from './slices/auth.slice';
import { uiSlice } from './slices/ui.slice';
import { slotsSlice } from './slices/slots.slice';

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
    slots: slotsSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

- [ ] Store configured
- [ ] All slices registered

### 5.2 Create Auth Slice
**File**: `src/store/slices/auth.slice.ts`

```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { token: null, user: null, isLoading: false, error: null },
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
    },
  },
});

export const { setToken, setUser, logout } = authSlice.actions;
export default authSlice.reducer;
```

- [ ] Auth slice created with actions
- [ ] Unit test auth reducer

### 5.3 Create UI Slice
**File**: `src/store/slices/ui.slice.ts`

```typescript
const uiSlice = createSlice({
  name: 'ui',
  initialState: { 
    theme: 'light',
    sidebarOpen: false,
    loading: false,
  },
  reducers: {
    setTheme: (state, action) => { state.theme = action.payload; },
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
  },
});
```

- [ ] UI slice created
- [ ] Expandable for future UI state

### 5.4 Create Slots Slice
**File**: `src/store/slices/slots.slice.ts`

```typescript
const slotsSlice = createSlice({
  name: 'slots',
  initialState: { 
    items: [],
    selectedSlot: null,
    filters: {},
  },
  reducers: {
    setSlots: (state, action) => { state.items = action.payload; },
    setSelectedSlot: (state, action) => { state.selectedSlot = action.payload; },
  },
});
```

- [ ] Slots slice created
- [ ] Ready for API integration

### 5.5 Create Store Hooks
**File**: `src/store/hooks.ts`

```typescript
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

- [ ] Hooks created for type safety
- [ ] Can be used across app: `const dispatch = useAppDispatch()`

---

## 🔑 Phase 6: Setup TypeScript Types

### 6.1 Create Auth Types
**File**: `src/types/auth.types.ts`

```typescript
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
```

- [ ] Auth types created
- [ ] Used in auth slice

### 6.2 Create Slot Types
**File**: `src/types/slot.types.ts`

```typescript
export interface Court {
  id: string;
  name: string;
  address: string;
  rating: number;
  facilities: string[];
}

export interface Slot {
  id: string;
  court: Court;
  startTime: Date;
  endTime: Date;
  price: number;
  status: 'available' | 'booked' | 'expired';
  bookedBy?: string;
}
```

- [ ] Slot types created

### 6.3 Create Global Types Export
**File**: `src/types/index.ts`

```typescript
export * from './auth.types';
export * from './slot.types';
export * from './api.types';
```

- [ ] Barrel export created

---

## 📡 Phase 7: Setup API Layer

### 7.1 Create Axios Client
**File**: `src/api/client.ts`

```typescript
import axios from 'axios';
import { store } from '@/src/store/store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Request interceptor - add token
client.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle errors
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired - logout
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);
```

- [ ] Axios client created with interceptors
- [ ] Token handling configured
- [ ] Error handling setup

### 7.2 Create Auth Service
**File**: `src/api/auth.service.ts`

```typescript
import { client } from './client';
import { LoginRequest, LoginResponse, User } from '@/src/types';

export const authService = {
  login: (data: LoginRequest) => 
    client.post<LoginResponse>('/auth/login', data),
  
  register: (data: any) => 
    client.post<LoginResponse>('/auth/register', data),
  
  logout: () => 
    client.post('/auth/logout'),
  
  getProfile: () => 
    client.get<User>('/auth/profile'),
};
```

- [ ] Auth service created
- [ ] All endpoints defined
- [ ] Proper typing

### 7.3 Create Slots Service
**File**: `src/api/slots.service.ts`

```typescript
import { client } from './client';
import { Slot } from '@/src/types';

export const slotsService = {
  list: (params?: any) => 
    client.get<Slot[]>('/slots', { params }),
  
  getById: (id: string) => 
    client.get<Slot>(`/slots/${id}`),
  
  book: (slotId: string) => 
    client.post(`/slots/${slotId}/book`),
  
  create: (data: any) => 
    client.post<Slot>('/slots', data),
};
```

- [ ] Slots service created
- [ ] All CRUD endpoints defined

---

## 🔐 Phase 8: Create Auth Gate

### 8.1 Create Auth Gate Component
**File**: `src/components/AuthGate.tsx`

```typescript
import { useAppSelector } from '@/src/store/hooks';
import { useSegments, useRouter } from 'expo-router';
import { useEffect } from 'react';

export const AuthGate = ({ children }) => {
  const token = useAppSelector((state) => state.auth.token);
  const segments = useSegments();
  const router = useRouter();
  const inAuthGroup = segments[0] === '(auth)';

  useEffect(() => {
    if (!token && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (token && inAuthGroup) {
      router.replace('/(tabs)/index');
    }
  }, [token, inAuthGroup]);

  return children;
};
```

- [ ] Auth gate created
- [ ] Handles route protection
- [ ] Tests with token state changes

### 8.2 Create Loading Screen Component
**File**: `src/components/LoadingScreen.tsx`

```typescript
export const LoadingScreen = () => (
  <View style={styles.container}>
    <ActivityIndicator size="large" color={COLORS.primary} />
  </View>
);
```

- [ ] Loading screen created

---

## 🔄 Phase 9: Update Root Layout with Providers

### 9.1 Update app/_layout.tsx
```typescript
import { ReduxProvider } from 'react-redux';
import { AuthGate } from '@/src/components/AuthGate';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { FONTS } from '@/src/assets/fonts';
import { store } from '@/src/store/store';

export default function RootLayout() {
  const [fontsLoaded] = useFonts(FONTS);

  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  return (
    <ReduxProvider store={store}>
      <AuthGate>
        <Slot />
      </AuthGate>
    </ReduxProvider>
  );
}
```

- [ ] Root layout updated with Redux provider
- [ ] Auth gate integrated
- [ ] Font loading verified
- [ ] Test app startup

---

## 🔄 Phase 10: Create Auth Screens

### 10.1 Create Auth Group Layout
**File**: `app/(auth)/_layout.tsx`

```typescript
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
```

- [ ] Auth layout created
- [ ] Screen navigation setup

### 10.2 Migrate Login Screen
**File**: `app/(auth)/login.tsx`

- [ ] Copy from `root/app/login.tsx` or create new
- [ ] Add Redux dispatch for login
- [ ] Use new components (Button, Input, Text)
- [ ] Add form validation

- [ ] Screen created & tested
- [ ] Works with auth service
- [ ] Commits token to Redux

### 10.3 Migrate Register Screen
**File**: `app/(auth)/register.tsx`

- [ ] Similar to login
- [ ] Form validation
- [ ] Password confirmation

- [ ] Screen created & tested

### 10.4 Migrate Forgot Password Screen
**File**: `app/(auth)/forgot-password.tsx`

- [ ] Email input
- [ ] Reset flow

- [ ] Screen created & tested

---

## 📱 Phase 11: Migrate App Screens

### 11.1 Update Home Screen
**File**: `app/(tabs)/index.tsx`

- [ ] Update imports to use new theme
- [ ] Replace color hardcoding with COLORS constant
- [ ] Use new Text, Button components where applicable
- [ ] Test with actual layout

```typescript
import { COLORS, SPACING } from '@/src/styles';
import { Text, Button } from '@/src/components';
```

- [ ] Home screen updated
- [ ] All colors use theme
- [ ] Tests pass

### 11.2 Update Search Screen
**File**: `app/(tabs)/explore.tsx`

- [ ] Update theme imports
- [ ] Component updates

- [ ] Screen updated & tested

### 11.3 Update Chat Screen
**File**: `app/(tabs)/chat.tsx`

- [ ] Add chat list functionality
- [ ] Use unified components

- [ ] Screen created

### 11.4 Update Profile Screen
**File**: `app/(tabs)/profile.tsx`

- [ ] Display user data from Redux
- [ ] Logout functionality

```typescript
const dispatch = useAppDispatch();
const user = useAppSelector(state => state.auth.user);
```

- [ ] Screen created & tested
- [ ] Shows user info
- [ ] Logout button works

### 11.5 Create Post Screen
**File**: `app/(tabs)/post.tsx`

- [ ] Form for creating new slot
- [ ] API integration

- [ ] Screen created

---

## ✅ Phase 12: Testing & QA

### 12.1 Unit Tests
- [ ] Test auth reducer
- [ ] Test components render
- [ ] Test hooks (useAuth, useSlots)

### 12.2 Integration Tests
- [ ] Test auth flow (login → home → logout)
- [ ] Test navigation between screens
- [ ] Test Redux state management

### 12.3 Manual Testing
- [ ] App starts without errors
- [ ] Fonts load correctly
- [ ] Colors are consistent
- [ ] Navigation works
- [ ] Auth flow works (register → login → home → logout)
- [ ] API calls work (with mock/staging server)

### 12.4 Performance Check
- [ ] Bundle size not increased significantly
- [ ] App startup time acceptable
- [ ] No memory leaks
- [ ] No console warnings/errors

---

## 🗑️ Phase 13: Cleanup & Removal

### 13.1 Delete Old Files
```bash
rm -rf root/app/              # Old Expo Router (unused)
rm root/App.js                 # Old entry point
rm root/index.js               # Old entry point
rm -rf root/src/               # Old src structure (if fully migrated)
rm -rf BadMinConnect/          # Consolidated into root src/
```

- [ ] Old files removed
- [ ] Backup still exists (in BACKUP_* folders)

### 13.2 Clean Package.json
```json
{
  "name": "badminconnect",
  "main": "expo-router/entry",
  "version": "1.0.0",
  "scripts": { ... }
}
```

- [ ] Remove duplicate entries
- [ ] Only one package.json at root level
- [ ] Clean up unused dependencies

### 13.3 Clean App.json
- [ ] Single app.json at root
- [ ] Correct entry point set

- [ ] Config cleaned

---

## 📝 Phase 14: Documentation

### 14.1 Update README.md
- [ ] Add new folder structure
- [ ] Update getting started
- [ ] Update contribution guidelines

### 14.2 Update ARCHITECTURE.md
- [ ] Mark current state as complete
- [ ] Document any changes made
- [ ] Update success criteria

### 14.3 Create CODING_STANDARDS.md
- [ ] Document naming conventions
- [ ] Component examples
- [ ] Redux patterns
- [ ] Import path standards

---

## 🎯 Final Checklist

### Pre-Merge Review
- [ ] All tests passing
- [ ] No console warnings/errors
- [ ] Code reviewed by team lead
- [ ] All files properly named and organized
- [ ] No dead code or commented out code
- [ ] Proper commit messages

### Post-Merge Steps
- [ ] Delete backup branch (keep tag)
- [ ] Announce completion to team
- [ ] Update team wiki/docs
- [ ] Schedule knowledge transfer session

---

## 📞 Troubleshooting

### If imports fail:
- [ ] Check tsconfig.json paths aliases
- [ ] Verify file extensions (.tsx/.ts)
- [ ] Clear node_modules: `rm -rf node_modules && npm install`

### If fonts don't load:
- [ ] Check font file names match exactly
- [ ] Verify font files exist in assets folder
- [ ] Clear Expo cache: `expo start --clear`

### If Redux doesn't work:
- [ ] Check store provider wrapping root layout
- [ ] Verify slice names match reducer keys
- [ ] Check action creators are exported

---

## 📊 Progress Tracking

| Phase | Status | % Complete | Notes |
|-------|--------|-----------|-------|
| 1. Backup | ⭕ | 0% | - |
| 2. Styles | ⭕ | 0% | - |
| 3. Components | ⭕ | 0% | - |
| 4. Fonts | ⭕ | 0% | - |
| 5. Redux | ⭕ | 0% | - |
| 6. Types | ⭕ | 0% | - |
| 7. API | ⭕ | 0% | - |
| 8. Auth Gate | ⭕ | 0% | - |
| 9. Providers | ⭕ | 0% | - |
| 10. Auth Screens | ⭕ | 0% | - |
| 11. App Screens | ⭕ | 0% | - |
| 12. Testing | ⭕ | 0% | - |
| 13. Cleanup | ⭕ | 0% | - |
| 14. Docs | ⭕ | 0% | - |
| **TOTAL** | ⭕ | 0% | **~12 days** |

---

**Last Updated**: [TO BE FILLED]  
**Last Updated By**: [Team Member Name]

---

> 💡 **Pro Tip**: Track progress in this file, update status regularly, and celebrate milestones!
