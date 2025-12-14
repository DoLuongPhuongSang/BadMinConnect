# Mobile App Deployment Guide - EAS Build

This guide covers deploying the badminconnect mobile app using Expo Application Services (EAS Build).

## Prerequisites

1. **Expo Account**: Create a free account at [expo.dev](https://expo.dev)
2. **Node.js**: Version 18+ installed
3. **EAS CLI**: Install globally with `npm install -g eas-cli`

## Initial Setup

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

Enter your Expo account credentials.

### Step 3: Configure EAS Project

```bash
cd FE
eas build:configure
```

This will:
- Create/update `eas.json` configuration
- Generate a project ID in `app.json`

**Important**: After running this command, update the `projectId` in `app.json` if needed.

### Step 4: Update API URLs

Before building, update the API URLs in `eas.json`:

- **Development**: Update `EXPO_PUBLIC_API_URL` in `development` profile
- **Preview/Staging**: Update `EXPO_PUBLIC_API_URL` in `preview` profile  
- **Production**: Update `EXPO_PUBLIC_API_URL` in `production` profile

## Build Profiles

### Development Build

For testing with development features and hot reloading:

```bash
npm run build:dev
# or
eas build --profile development --platform android
```

**Output**: APK file for internal testing
**API URL**: Uses development API (http://10.0.121.115:3000)

### Preview Build

For internal testing before production:

```bash
npm run build:preview
# or
eas build --profile preview --platform android
```

**Output**: APK file for internal distribution
**API URL**: Uses staging API (update in eas.json)

### Production Build

For Play Store submission:

```bash
npm run build:prod
# or
eas build --profile production --platform android
```

**Output**: AAB (Android App Bundle) file for Google Play Store
**API URL**: Uses production API (update in eas.json)

## Build Process

1. **Start Build**: Run the build command
2. **Monitor Progress**: EAS will show build progress in terminal
3. **Download**: Once complete, download link will be provided
4. **Install**: Install APK on Android device or upload AAB to Play Store

## Updating App Version

Before each production build:

1. **Update version in `app.json`**:
   ```json
   "version": "1.0.1"
   ```

2. **Update versionCode in `app.json`** (Android):
   ```json
   "android": {
     "versionCode": 2
   }
   ```

## Google Play Store Submission

### Option 1: Manual Upload

1. Build production AAB:
   ```bash
   npm run build:prod
   ```

2. Download the AAB file from EAS dashboard

3. Upload to Google Play Console:
   - Go to [Play Console](https://play.google.com/console)
   - Create new release
   - Upload the AAB file

### Option 2: Automated Submission (Recommended)

1. **Create Google Service Account**:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a service account
   - Download JSON key file
   - Grant Play Console access

2. **Save Service Account Key**:
   - Place JSON file as `google-service-account.json` in `FE` folder
   - Add to `.gitignore` (already included)

3. **Submit Automatically**:
   ```bash
   npm run submit:android
   # or
   eas submit --platform android
   ```

## Environment Variables

Environment variables are configured in `eas.json` for each build profile:

```json
{
  "build": {
    "production": {
      "env": {
        "EXPO_PUBLIC_API_URL": "https://your-production-api.com"
      }
    }
  }
}
```

**Important**: Update these URLs before building for each environment.

## Troubleshooting

### Build Fails

1. Check build logs in terminal or EAS dashboard
2. Verify all dependencies are installed: `npm install`
3. Check `app.json` configuration is valid
4. Ensure API URLs are accessible

### App Crashes on Launch

1. Check API URL is correct and accessible
2. Verify backend CORS allows mobile app requests
3. Check device logs: `adb logcat` (Android)

### Keystore Issues

- EAS manages signing keys automatically
- No manual keystore setup required
- Keys are securely stored in EAS

## Build Status

Check build status:
- Terminal output
- [EAS Dashboard](https://expo.dev/accounts/[your-account]/projects/badminconnect/builds)

## Quick Reference

```bash
# Development build (APK)
npm run build:dev

# Preview build (APK)
npm run build:preview

# Production build (AAB)
npm run build:prod

# Submit to Play Store
npm run submit:android

# Check build status
eas build:list

# View build details
eas build:view [BUILD_ID]
```

## Notes

- **First Build**: May take 15-20 minutes (dependencies download)
- **Subsequent Builds**: Usually 5-10 minutes
- **Free Tier**: Limited build minutes per month
- **Production Keys**: EAS manages signing automatically
- **Updates**: Use OTA updates for JS changes without rebuilding

## Support

- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [Expo Forums](https://forums.expo.dev/)
- [EAS Build Status](https://status.expo.dev/)
