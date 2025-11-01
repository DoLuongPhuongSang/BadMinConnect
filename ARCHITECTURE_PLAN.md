# 🏗️ BadMinConnect - Project Architecture Analysis & Restructuring Plan

**Ngày tạo**: November 1, 2025  
**Phiên bản**: 1.0  
**Tác giả**: Architecture Team

---

## 📋 Mục Lục

1. [Current State Analysis](#current-state-analysis)
2. [Problems & Conflicts](#problems--conflicts)
3. [Proposed Architecture](#proposed-architecture)
4. [Restructuring Steps](#restructuring-steps)
5. [Implementation Timeline](#implementation-timeline)
6. [Code Standards](#code-standards)

---

## 🔍 Current State Analysis

### Current Project Structure

Dự án hiện tại được chia thành **3 cấu trúc riêng biệt**:

#### 1️⃣ **Root Directory** (`D:\learn\IE307.Q12\`)
- **Type**: Expo App using File-Based Routing (Expo Router)
- **Entry Point**: `App.js` (React Navigation) + `index.js`
- **Package Manager**: npm
- **Main Folder**: `/src` (JSX/JS files)
- **Navigation**: Redux Toolkit + React Navigation Stack
- **Fonts**: Montserrat (in `/assets/fonts/`)
- **Status**: ⚠️ **Conflicting** - Using both Expo Router và React Navigation

**Key Files:**
```
root/
├── App.js                     # Main app wrapper with Redux Provider
├── index.js                   # registerRootComponent entry
├── package.json              # Has both React Navigation + Redux
├── app/                       # Expo Router files (NEW - not used)
├── src/                       # Old structure with React Navigation
│   ├── navigations/
│   │   ├── AppNavigator.jsx   # Stack Navigator setup
│   │   ├── BottomNavigator.jsx
│   │   └── AuthStackNavigator.jsx
│   ├── screens/
│   ├── components/
│   └── styles/
└── store/                     # Redux store setup
```

**Problems:**
- ❌ `/app` folder (Expo Router) không được sử dụng
- ❌ Redux Toolkit + Redux (redundant dependencies)
- ❌ Montserrat fonts được define trong nhiều nơi
- ❌ Colors defined in `src/styles/colors.ts` nhưng cũng có `constants/theme.ts`

---

#### 2️⃣ **BadMinConnect Directory** (`D:\learn\IE307.Q12\BadMinConnect\`)
- **Type**: Expo App using File-Based Routing (Expo Router) - CLEAN
- **Entry Point**: expo-router/entry
- **Package Manager**: npm
- **Navigation**: Expo Router (tabs)
- **Fonts**: None explicitly loaded
- **Features**: Header + Bottom Tab Navigation + FAB
- **Status**: ✅ **Clean** - Mới code nguyên mẫu

**Key Files:**
```
BadMinConnect/
├── app/
│   ├── _layout.tsx           # Root layout
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Tab router + Header + FAB
│   │   ├── index.tsx         # Home page
│   │   ├── explore.tsx
│   │   ├── chat.tsx
│   │   ├── profile.tsx
│   │   └── post.tsx
│   └── modal.tsx
├── components/
│   └── header.tsx            # NEW Header component
├── constants/
│   └── theme.ts
└── package.json              # Only Expo Router
```

**Advantages:**
- ✅ Clean file-based routing
- ✅ Modern Expo Router setup
- ✅ Good component structure
- ✅ TypeScript support
- ✅ Header + Navigation implemented

---

### Dependency Comparison

| Package | Root | BadMinConnect | Status |
|---------|------|---------------|--------|
| expo | ^54.0.19 | ~54.0.19 | ✅ Same |
| react-navigation | ^7.x | None | ⚠️ Different |
| redux / @reduxjs/toolkit | ✅ | ❌ | ⚠️ Inconsistent |
| expo-router | ⚠️ (not used) | ✅ | ✅ Used in BadMinConnect |
| TypeScript | ✅ | ✅ | ✅ Both |
| expo-linear-gradient | ❌ | ✅ | ❌ Missing in Root |

---

### Navigation Patterns

**Root Project:**
- React Navigation Stack + Redux
- Manual authentication logic
- 3 stack navigators (Auth, App, Payment)
- Token-based routing

**BadMinConnect:**
- Expo Router (File-based)
- 5-tab bottom navigation
- Header component
- FAB for "Đăng Slot"

---

## ⚠️ Problems & Conflicts

### 🔴 **Critical Issues**

1. **Dual Navigation Systems**
   - Root: React Navigation (manual stack setup)
   - BadMinConnect: Expo Router (file-based)
   - ❌ **Conflict**: Cannot use both simultaneously
   - **Impact**: Confusion, duplicate code, maintenance nightmare

2. **Duplicate Code**
   ```
   Root/App.js
   BadMinConnect/app/_layout.tsx
   ├── Both define header + navigation
   ├── Different implementation styles
   └── Share 0% code
   ```

3. **Font Management**
   - Root: Montserrat in `src/assets/fonts/` + Roboto in `src/assets/`
   - BadMinConnect: Arimo (hardcoded in components)
   - ❌ **Conflict**: No unified font loading strategy

4. **Theme/Colors Inconsistency**
   ```
   Root/
   ├── src/styles/colors.ts       # #1D3D3D, #16A34A
   ├── constants/theme.ts         # Primary, Secondary
   
   BadMinConnect/
   └── constants/theme.ts         # Different structure
   ```

5. **Package.json Duplication**
   - Root has 2 package.json entries (malformed)
   - BadMinConnect separate with different versions
   - ❌ **Conflict**: Multiple npm configurations

6. **Component Reusability = 0%**
   - Root components in `src/components/`: AppButton, AppText, etc.
   - BadMinConnect components: separate Header, themed components
   - ❌ **Problem**: No shared component library

7. **TypeScript vs JavaScript Mixed**
   - Root: Mix of JSX (screens), TS (store)
   - BadMinConnect: Pure TSX
   - ❌ **Conflict**: Inconsistent typing strategy

---

### 🟡 **Secondary Issues**

8. **Redux Setup**
   - Only root has Redux (authReducer)
   - BadMinConnect has no state management
   - ❌ **Problem**: BadMinConnect will need authentication

9. **Asset Organization**
   - Fonts in 3 locations: `assets/fonts/`, `src/assets/fonts/`
   - Images scattered
   - ❌ **Problem**: Not DRY

10. **No API/Service Layer**
    - No axios setup integrated
    - No interceptors for token handling
    - ❌ **Problem**: Backend integration unclear

11. **Folder Structure Confusion**
    - `/app` (Expo Router - unused)
    - `/src` (React Navigation - actual)
    - `/BadMinConnect` (Expo Router - partial)
    - ❌ **Problem**: Which one is the real project?

---

## ✅ Proposed Architecture

### 🎯 Decision: **Consolidate to BadMinConnect + Migrate Root Logic**

**Why BadMinConnect?**
1. ✅ Expo Router is more modern (React 19 compatible)
2. ✅ File-based routing is cleaner
3. ✅ Header + Navigation already implemented
4. ✅ TypeScript-first
5. ✅ Better for scaling

**Strategy:**
- Keep BadMinConnect as the **main app**
- Migrate auth logic from Root to BadMinConnect
- Migrate Redux store to BadMinConnect
- Create unified component library
- Standardize theme/colors/fonts

---

### 📁 Final Unified Structure

```
IE307.Q12/
├── 📄 README.md                          # Project docs
├── 📄 ARCHITECTURE.md                    # This file (updated)
├── 📄 package.json                       # Root (deleted later)
├── 📄 package-lock.json
├── 📄 tsconfig.json
├── 📄 app.json                          # Root (deleted later)
│
├── 🚀 app/                              # Expo Router - File-based
│   ├── _layout.tsx                      # Root layout + fonts + theme
│   ├── (auth)/                          # Auth stack group
│   │   ├── _layout.tsx                  # Auth layout
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/                          # Main app stack group
│   │   ├── _layout.tsx                  # Header + Bottom tabs + FAB
│   │   ├── index.tsx                    # Home
│   │   ├── explore.tsx                  # Search
│   │   ├── chat.tsx                     # Chat
│   │   ├── profile.tsx                  # Profile
│   │   └── post.tsx                     # Post slot (FAB)
│   └── modal.tsx
│
├── 📦 src/                              # Source code
│   ├── api/                             # API & Services
│   │   ├── client.ts                    # Axios instance
│   │   ├── auth.service.ts              # Auth API calls
│   │   ├── slots.service.ts             # Slots API calls
│   │   └── interceptors.ts              # Token handling
│   │
│   ├── components/                      # Reusable components
│   │   ├── common/
│   │   │   ├── Header.tsx               # Header (from BadMinConnect)
│   │   │   ├── Button.tsx               # Unified button (from Root)
│   │   │   ├── Text.tsx                 # Unified text
│   │   │   ├── Input.tsx                # Unified input
│   │   │   └── SafeView.tsx             # Safe area wrapper
│   │   ├── ui/                          # UI components
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   └── IconSymbol.tsx
│   │   └── features/                    # Feature-specific components
│   │       ├── CourtCard.tsx            # Court listing card
│   │       ├── SlotBooking.tsx          # Booking component
│   │       └── ChatBubble.tsx
│   │
│   ├── screens/                         # Screen pages (for reference)
│   │   ├── HomeScreen.jsx               # Reference (actual code in app/tabs/index.tsx)
│   │   ├── AuthScreen.jsx               # Reference
│   │   └── ...
│   │
│   ├── services/                        # Business logic
│   │   ├── auth.service.ts              # Auth logic
│   │   ├── slot.service.ts              # Slot management
│   │   └── chat.service.ts              # Chat logic
│   │
│   ├── store/                           # Redux/Zustand
│   │   ├── store.ts                     # Store config
│   │   ├── slices/
│   │   │   ├── authSlice.ts             # Auth state
│   │   │   ├── slotSlice.ts             # Slots state
│   │   │   └── uiSlice.ts               # UI state
│   │   └── reducers/
│   │       └── authReducer.ts
│   │
│   ├── hooks/                           # Custom hooks
│   │   ├── useColorScheme.ts            # (keep existing)
│   │   ├── useAuth.ts                   # Auth hook
│   │   ├── useSlots.ts                  # Slots hook
│   │   └── useTheme.ts
│   │
│   ├── types/                           # TypeScript types
│   │   ├── index.ts                     # Export all types
│   │   ├── auth.types.ts                # Auth types
│   │   ├── slot.types.ts                # Slot types
│   │   └── api.types.ts
│   │
│   ├── utils/                           # Utilities
│   │   ├── validators.ts                # Form validators
│   │   ├── formatters.ts                # Date/number formatters
│   │   ├── constants.ts                 # App constants
│   │   └── helpers.ts
│   │
│   ├── styles/                          # Centralized styling
│   │   ├── colors.ts                    # Unified color palette
│   │   ├── spacing.ts                   # Spacing constants
│   │   ├── typography.ts                # Font sizes, weights
│   │   └── theme.ts                     # Complete theme object
│   │
│   └── assets/                          # Media files
│       ├── fonts/
│       │   ├── Arimo/                   # Primary font
│       │   ├── Montserrat/              # Secondary (optional)
│       │   └── Roboto/                  # Fallback
│       ├── images/
│       │   ├── icons/
│       │   ├── backgrounds/
│       │   └── illustrations/
│       └── animations/
│           └── lottie/
│
├── 🎨 constants/                        # App constants
│   ├── theme.ts                         # → merge to src/styles/theme.ts
│   ├── images.ts                        # Image imports
│   └── typography.ts
│
├── 🪝 hooks/                            # (move to src/hooks/)
│   ├── use-color-scheme.ts
│   └── use-theme-color.ts
│
├── 📱 assets/                           # (consolidate)
│   ├── fonts/                           # Montserrat + Roboto
│   ├── images/
│   │   ├── app-logo.png
│   │   ├── backgrounds/
│   │   └── icons/
│   └── ...
│
├── 🏪 store/                            # (move to src/store/)
│   ├── store.ts
│   ├── slices/
│   └── reducers/
│
├── 📝 types/                            # TypeScript definitions
│   └── global.ts
│
├── .env                                 # Environment variables
├── .env.example
├── .gitignore
├── tsconfig.json
├── eslint.config.js
│
└── 🗑️ [DELETE]                          # Remove
    ├── BadMinConnect/                   # Merge content here
    ├── src/ (old structure)             # Merge to new src/
    └── index.js (old entry)             # Use expo-router
```

---

## 🔄 Restructuring Steps

### **Phase 1: Analysis & Planning** ✅ (DONE)
- [x] Analyze current structure
- [x] Identify conflicts
- [x] Propose unified structure
- [x] Document decision

### **Phase 2: Prepare New Structure** (NEXT)
```bash
# 1. Backup current state
git commit -m "Backup before restructuring"
git branch backup/before-restructure

# 2. Clean up root directories
rm -rf root/app/                    # Remove unused Expo Router
rm root/index.js                    # Remove old entry point
rm root/App.js                      # Will use expo-router/entry instead

# 3. Move BadMinConnect content to root (if consolidating)
# OR keep separate and update imports
```

### **Phase 3: Migrate Code**

#### 3.1 Merge Redux Store
```bash
# Move from BadMinConnect to src/store/
BadMinConnect/store → src/store/
- Keep auth reducer
- Add new slices for slots, UI, etc.
```

#### 3.2 Create Unified Components
```bash
# From Root: AppButton, AppText, AppTextInput, AppSafeView
# Migrate to: src/components/common/

# From BadMinConnect: Header
# Keep in: src/components/common/Header.tsx
```

#### 3.3 Standardize Fonts
```javascript
// src/assets/fonts/index.ts
export const fonts = {
  'Arimo-Regular': require('./Arimo-Regular.ttf'),
  'Roboto-Bold': require('./Roboto-Bold.ttf'),
  // ...
};
```

#### 3.4 Unify Theme/Colors
```typescript
// src/styles/theme.ts - SINGLE SOURCE OF TRUTH
export const theme = {
  colors: {
    primary: '#16A34A',
    secondary: '#1B4332',
    background: '#F6F8F7',
    // ...
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    // ...
  },
  typography: {
    heading: { fontSize: 24, fontWeight: '700' },
    // ...
  }
};
```

### **Phase 4: Update App Entry**
```typescript
// app/_layout.tsx
import { useFonts } from 'expo-font';
import { theme } from '@/src/styles/theme';
import { fonts } from '@/src/assets/fonts';

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fonts);
  
  if (!fontsLoaded) return <LoadingScreen />;
  
  return (
    <ThemeProvider value={theme}>
      <ReduxProvider store={store}>
        <AuthGate>
          <Slot />
        </AuthGate>
      </ReduxProvider>
    </ThemeProvider>
  );
}
```

### **Phase 5: Create Auth Gate**
```typescript
// src/components/AuthGate.tsx
- Check Redux auth token
- Route to (auth) or (tabs) accordingly
```

### **Phase 6: API Integration**
```typescript
// src/api/client.ts
import axios from 'axios';
import { store } from '@/src/store/store';

const client = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

// Token interceptor
client.interceptors.request.use((config) => {
  const token = store.getState().authSlice.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### **Phase 7: Testing & Cleanup**
```bash
# Test each screen
# Remove old code
# Final cleanup
```

---

## 📅 Implementation Timeline

| Phase | Duration | Tasks |
|-------|----------|-------|
| **1. Planning** | 1 day | ✅ DONE |
| **2. Backup & Setup** | 1 day | Setup folder structure, git branch |
| **3. Components Migration** | 2 days | Migrate components, unify Button/Text/Input |
| **4. Redux & Store** | 1 day | Merge Redux setup, create slices |
| **5. Routing & Auth** | 2 days | Auth gate, route protection |
| **6. API Integration** | 2 days | Axios setup, interceptors, services |
| **7. Testing** | 2 days | Integration testing, debugging |
| **8. Documentation** | 1 day | Update README, code comments |
| **Total** | **~12 days** | - |

---

## 📋 Code Standards

### **1. File Naming**
```
✅ CORRECT:
- components/Button.tsx          (PascalCase for components)
- hooks/useAuth.ts               (camelCase, use prefix)
- services/auth.service.ts       (kebab-case + suffix)
- types/auth.types.ts            (kebab-case + suffix)

❌ WRONG:
- components/button.tsx          (lowercase)
- hooks/authHook.ts              (no use prefix)
- services/authService.ts        (camelCase)
```

### **2. Component Structure**
```typescript
// ✅ CORRECT
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '@/src/styles/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
}) => (
  <View style={[styles.button, styles[variant]]}>
    <Text style={styles.title}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  // styles
});
```

### **3. Redux Setup**
```typescript
// ✅ CORRECT - Using Redux Toolkit
import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: { token: null, user: null },
  reducers: {
    setToken: (state, action) => {
      state.token = action.payload;
    },
  },
});

export const { setToken } = authSlice.actions;
export default authSlice.reducer;
```

### **4. Type Safety**
```typescript
// types/auth.types.ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}
```

### **5. Import Paths**
```typescript
// ✅ CORRECT - Use aliases
import { Button } from '@/src/components/common/Button';
import { useAuth } from '@/src/hooks/useAuth';
import { theme } from '@/src/styles/theme';

// ❌ WRONG - Relative paths
import { Button } from '../../components/common/Button';
import useAuth from '../../../hooks/useAuth';
```

### **6. Environment Variables**
```env
EXPO_PUBLIC_API_URL=https://api.badminconnect.com
EXPO_PUBLIC_APP_NAME=BadMinConnect
EXPO_PUBLIC_VERSION=1.0.0
```

### **7. Git Commits**
```bash
✅ CORRECT:
git commit -m "feat: add authentication screen"
git commit -m "refactor: consolidate theme colors"
git commit -m "fix: header navigation issue"

❌ WRONG:
git commit -m "update"
git commit -m "final changes"
git commit -m "fix bug"
```

---

## 🎯 Success Criteria

- ✅ Single entry point (expo-router)
- ✅ No duplicate code
- ✅ Centralized theme (colors, fonts, spacing)
- ✅ Unified component library
- ✅ Redux for global state
- ✅ TypeScript everywhere
- ✅ API service layer
- ✅ 100% code coverage of auth flow
- ✅ Documentation complete

---

## 📚 References

- [Expo Router Docs](https://expo.dev/router)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [React Native Best Practices](https://reactnative.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 📝 Notes

**Important:**
- All team members must read this document
- Follow the folder structure exactly
- Use import aliases for consistency
- Update this document as structure evolves
- Code reviews required before merge

**Next Steps:**
1. Review this architecture with team
2. Get approval
3. Create restructuring branch
4. Execute Phase 2-3 immediately
5. Test thoroughly before merge to main

---

**Document Status**: 🟢 DRAFT - Ready for Review
