# 🏸 BadMinConnect - Badminton Court Booking App

A modern React Native mobile app for finding badminton courts, booking slots, and connecting with players.

## 🎯 Features

### ✅ Authentication
- **Login Screen** - Pre-filled test credentials for easy testing
- **Register Screen** - User registration with validation
- **Forgot Password** - Password recovery flow
- Mock authentication with Redux state management

### ✅ Navigation
- **5-Tab Navigation** with custom styling
  - 🏠 **Trang chủ** (Home) - Browse nearby courts
  - 🔍 **Tìm kiếm** (Search) - Search and filter courts
  - ➕ **Đăng slot** (Post) - Create new slots
  - 💬 **Chat** - Messaging with players
  - 👤 **Cá nhân** (Profile) - User profile
- **Centered FAB Button** - "Đăng slot" bubble in middle

### ✅ Home Screen
- Search bar for courts
- Quick action buttons (Đặt lịch, Sân gần nhất, Giải đấu, Tìm đối)
- Nearby courts listings
- VIP courts section
- Star ratings and availability status

### ✅ Search Screen
- Advanced filtering options
- Court search with ratings
- Price and distance information
- Real-time filtering

## 🏗️ Architecture

### Project Structure
```
D:\learn\IE307.Q12\
├── app/                           # Expo Router file-based routing
│   ├── (auth)/                    # Auth group
│   │   ├── _layout.tsx            # Auth stack layout
│   │   ├── login.tsx              # Login screen
│   │   ├── register.tsx           # Register screen
│   │   └── forgot-password.tsx    # Password reset
│   ├── (tabs)/                    # Tab navigation group
│   │   ├── _layout.tsx            # Tab layout with header & FAB
│   │   ├── index.tsx              # Home screen
│   │   ├── explore.tsx            # Search screen
│   │   ├── post.tsx               # Post slot screen
│   │   ├── chat.tsx               # Chat screen
│   │   └── profile.tsx            # Profile screen
│   └── _layout.tsx                # Root layout
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx         # Unified button component
│   │   │   ├── Input.tsx          # Unified input component
│   │   │   ├── Text.tsx           # Unified text component
│   │   │   ├── Header.tsx         # App header
│   │   │   └── SafeView.tsx       # Safe area wrapper
│   │   └── AuthGate.tsx           # Auth protection (optional)
│   ├── styles/
│   │   ├── colors.ts              # Color palette
│   │   ├── typography.ts          # Font styles
│   │   ├── spacing.ts             # Spacing scale
│   │   ├── theme.ts               # Unified theme
│   │   └── index.ts               # Barrel exports
│   ├── store/
│   │   ├── store.ts               # Redux store config
│   │   ├── hooks.ts               # Typed Redux hooks
│   │   └── slices/
│   │       ├── auth.slice.ts      # Auth state
│   │       ├── ui.slice.ts        # UI state
│   │       └── slots.slice.ts     # Slots state
│   ├── api/
│   │   ├── client.ts              # Axios client config
│   │   ├── auth.service.ts        # Auth API calls
│   │   └── slots.service.ts       # Slots API calls
│   ├── assets/
│   │   └── fonts/                 # Custom fonts
│   └── types/
│       ├── auth.types.ts          # Auth interfaces
│       └── slot.types.ts          # Slot interfaces
├── assets/
│   ├── fonts/                     # Font files (TTF)
│   └── images/                    # Icons & images
├── app.json                       # Expo configuration
├── tsconfig.json                  # TypeScript config
└── package.json                   # Dependencies
```

## 🚀 Tech Stack

- **Framework**: React Native with Expo
- **Routing**: Expo Router (file-based)
- **State**: Redux Toolkit
- **HTTP**: Axios with interceptors
- **Styling**: React Native StyleSheet + Platform-specific
- **Language**: TypeScript
- **UI Components**: Ionicons + Custom components
- **Gradients**: expo-linear-gradient

## 📦 Dependencies

### Core
```json
{
  "expo": "~54.0.19",
  "expo-router": "~6.0.13",
  "react": "19.1.0",
  "react-native": "0.81.5"
}
```

### State & HTTP
```json
{
  "@reduxjs/toolkit": "^2.9.0",
  "react-redux": "^9.2.0",
  "axios": "^1.12.2"
}
```

### UI & Icons
```json
{
  "@expo/vector-icons": "^15.0.3",
  "expo-linear-gradient": "^15.0.7",
  "react-native-safe-area-context": "~5.6.0"
}
```

## 🎨 Design System

### Colors
```typescript
{
  primary: '#0066FF',           // Blue
  secondary: '#00D4FF',         // Cyan
  success: '#4CAF50',           // Green
  error: '#FF6B6B',             // Red
  warning: '#FFA500',           // Orange
  background: '#F5F7FA',        // Light gray
  surface: '#FFFFFF',           // White
  text: '#1A202C'               // Dark
}
```

### Typography
- **Montserrat** - Primary font (headings, bold)
- **Roboto** - Secondary font (body, regular)
- Weights: 400, 500, 600, 700

### Spacing Scale
- xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, xxl: 32px

## 📱 Screen Designs

### Login Screen
- Logo with "BadMinConnect" title
- Email & password inputs
- Login button with loading state
- "Forgot password?" link
- Social login buttons (Google, Facebook)
- Register link

### Home Screen
- Header with notifications
- Search bar
- Quick action buttons (4 grid)
- Nearby courts section
- VIP courts section
- Each court card shows: image, name, location, stars, price, availability

### Search Screen
- Header with search and filters
- Horizontal filter chips (All, Nearest, Cheapest, Highest rated, VIP)
- Court listings with details
- Click to view details

### Tab Navigation
- 5 tabs with icons and labels
- **Centered FAB**: "Đăng slot" bubble (120px x 50px)
- Blue gradient with white text/icon
- Centered between two tabs

## 🔐 Authentication

### Test Credentials
```
Email: test@example.com
Password: password123
```

### Redux Auth State
```typescript
{
  token: string | null
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}
```

## 🛠️ Development

### Start Development Server
```bash
cd D:\learn\IE307.Q12
npx expo start --clear --port 8083
```

### Access App
- **Web**: http://localhost:8083
- **Mobile**: Scan QR code with Expo Go app

### Hot Reload
Changes are automatically reflected - no restart needed!

## 📊 Redux Store

### Auth Slice
- `loginUser` - Login with email/password
- `registerUser` - Create new account
- `logoutUser` - Clear auth state

### UI Slice
- Theme management
- Global loading state
- Modal controls

### Slots Slice
- Court listings
- Booking management
- Filters & search

## 🔗 API Integration

### Base Configuration
```typescript
// Using mock data for now
// Replace with real API endpoints

const BASE_URL = process.env.REACT_APP_API_URL
const timeout = 10000
```

### Interceptors
- **Request**: Add auth token
- **Response**: Handle errors (401, 403, 404, 500)
- **Error**: Logout on token expiration

## 🎯 Next Steps

1. **Backend Integration**
   - Replace mock data with real API
   - Implement authentication server
   - Setup database

2. **Features**
   - Real-time notifications
   - Chat functionality
   - Payment integration
   - Ratings & reviews

3. **Polish**
   - Add animations
   - Optimize images
   - Performance improvements
   - Deploy to app stores

## 📝 Code Standards

- **TypeScript** - 100% type coverage
- **Components** - Functional + hooks
- **Styling** - Platform-specific where needed
- **State** - Redux for global, useState for local
- **Comments** - Clear and concise

## 🤝 Contributing

Follow these patterns:
- Use unified components from `@/src/components`
- Use theme from `@/src/styles`
- Type all props with interfaces
- Use Redux hooks (`useAppSelector`, `useAppDispatch`)

## 📄 License

Private project for IE307 course

---

**🚀 Ready to use!** Start at `http://localhost:8083`
