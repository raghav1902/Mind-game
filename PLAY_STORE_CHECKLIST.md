# Mindfinity — Google Play Store Release Checklist

## 1. App Identity & Package
- **App Name:** `Mindfinity`
- **Package ID:** `com.hyperbytestudios.mindfinity`
- **Target Android SDK:** `37` (`minSdkVersion: 26`, configured in `android/variables.gradle`)
- **Version / Build:** Read dynamically via `@capacitor/app` `App.getInfo()` (`versionCode 1`, `versionName "1.0"` in `android/app/build.gradle`)
- **Offline Bundle:** `dist/` synced into `android/app/src/main/assets/public` via `npm run cap:sync`
- **Installed Native Plugins:** `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`, `@capacitor/local-notifications`

## 2. Central Release Configuration (`dist/config.js`) — Action Required Before Publishing
Populate these intentionally blank fields inside `dist/config.js` before building your release `.aab`:
- `supportEmail` — Developer support email shown in **Settings → Help & Support** and Play Console listing
- `websiteUrl` — Developer / app homepage shown in **Settings → About**
- `playStoreUrl` — Public Google Play listing URL used by **Rate App** and **Share App**

## 3. Audited Android Manifest & Permissions
- `android:allowBackup="true"` — Disclosed in `dist/privacy.html` and in-app **Privacy & Data** (standard Android OS local backup if user enables device backup; Mindfinity has no external servers).
- `INTERNET` — Declared by Capacitor WebView container metadata (no analytics, ads, or remote calls made by the app).
- `VIBRATE` — Optional haptic feedback on moves and wins.
- `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK` — Added by `@capacitor/local-notifications` for optional on-device Daily/Workout reminders (`SCHEDULE_EXACT_ALARM` explicitly removed via `tools:node="remove"`, using `isExactNotification: false`).

## 4. Build Signed `.aab` (On a machine with Android Studio / JDK 17+)
1. Open `mindfinity/android` in Android Studio (`npm run cap:open`), or install JDK 17+ and Android SDK.
2. Increment `versionCode` and `versionName` in `android/app/build.gradle` cleanly for each release.
3. In Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle**.
4. Create & safely back up your upload keystore (`.jks`) — never lose this key.
5. Build the `release` `.aab` (`minifyEnabled true` is configured in `android/app/build.gradle`) and smoke-test the signed APK/bundle on a physical Android device (back button, status bar themes, local notifications, offline boot, and notched safe-areas).

## 5. Ready Store Assets (`store-assets/`)
- **App Icon (`512×512`):** `store-assets/icon-512.png`
- **Feature Graphic (`1024×500`):** `store-assets/feature-graphic-1024x500.png`
- **Phone Screenshots (`1080×1920`):** `store-assets/screenshots/01-home.png` through `05-progress-skills.png`
- **Privacy Policy:** `dist/privacy.html` (host on HTTPS e.g. GitHub Pages / Cloudflare Pages and paste the live URL in Google Play Console)

## 6. Play Console Listing & Data Safety Answers
- **Short description (<=80 chars):**
  `1,200 offline brain puzzles, Mind DNA & daily workouts for all ages.`
- **Category:** `Education` or `Puzzle`
- **Data Safety Answers:**
  - Does your app collect or share any user data? **No**
  - All progress, multiple local profiles, Mind DNA stats, and settings stay strictly on-device (`localStorage` + WebView storage).
- **Target Audience / Families:**
  - Suitable for all ages (`Kids (<13)`, `Teen (13–17)`, `Adult (18–49)`, `Senior (50+)`).
  - Contains no ads, no third-party analytics SDKs, and no external social links in gameplay.

## 7. Pre-Production Launch Gate
- For new personal Google Play Console accounts, complete the required **14-day closed test** (12+ testers opted in) before applying for production access.
