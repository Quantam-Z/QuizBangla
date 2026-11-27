# QuizBangla

**Learn. Compete. Win.**  
A React Native + Expo mobile application for educational quizzes, national competitions, leaderboards, and rewards across Bangladesh (with bilingual **English** and **বাংলা** support, light/dark themes, and example data).

---

## Prerequisites

- **Node.js** 18+ (Node 22 recommended) and **npm**
- **Git** (if cloning from GitHub)
- For quick mobile testing: **Expo Go** app installed on Android (Play Store) or iOS (App Store)
- For standalone APK / native builds locally:
  - **Android:** Android Studio + Android SDK (JDK 17)
  - **iOS:** macOS + Xcode + CocoaPods

---

## 1. Install Dependencies

```bash
npm install
```

Type-check the TypeScript codebase:

```bash
npm run lint
```

---

## 2. Option A — Test Instantly on Your Phone with Expo Go (Recommended)

This is the fastest way to test the app on a real Android or iOS device without compiling a native binary.

1. Make sure your computer and phone are on the **same Wi-Fi network**.
2. Start the Expo Metro server:
   ```bash
   npm run start:expo
   ```
   *(If your phone is on mobile data or a restricted Wi-Fi network, run `npx expo start --tunnel` instead.)*
3. Open **Expo Go** on Android and scan the terminal QR code, or scan the QR code with the **Camera** app on iPhone.

---

## 3. Option B — Build an Android APK Locally to Install on Mobile

To generate an installable `.apk` file directly on your computer and side-load it onto an Android phone:

### Step 1: Generate native Android project files

```bash
npx expo prebuild --platform android
```

### Step 2: Build a Debug APK (easiest for test installs, no keystore needed)

```bash
cd android
./gradlew assembleDebug
```

On Windows (PowerShell / CMD):

```bat
cd android
gradlew.bat assembleDebug
```

Your installable APK will be generated at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### Step 3: Install on your Android phone

- **Via USB (ADB):** Connect your phone with **USB Debugging** enabled and run:
  ```bash
  npx expo run:android
  ```
  or install the built APK directly:
  ```bash
  adb install android/app/build/outputs/apk/debug/app-debug.apk
  ```
- **Without USB:** Copy `app-debug.apk` to your phone (Google Drive, Telegram, or USB file transfer), open the file on Android, and allow **"Install unknown apps"** when prompted.

*(For a Release APK, run `./gradlew assembleRelease` after configuring a signing keystore in `android/app/build.gradle`.)*

---

## 4. Option C — Build & Install on iOS (macOS + Xcode)

1. Generate the native iOS project and install CocoaPods:
   ```bash
   npx expo prebuild --platform ios
   ```
2. Run on iOS Simulator:
   ```bash
   npx expo run:ios
   ```
3. Install directly onto a connected iPhone:
   ```bash
   npx expo run:ios --device
   ```
   *(Select your Apple ID / Development Team in `ios/QuizBangla.xcworkspace` -> Signing & Capabilities inside Xcode if prompted.)*

---

## 5. Option D — Cloud APK Build via EAS (No Android Studio Required)

If you do not have Android Studio installed locally, you can build a shareable APK in the cloud using Expo Application Services (EAS):

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Once finished, EAS provides a download link and QR code to install the `.apk` directly on your Android phone.

---

## 6. Run the Web Version Locally

To export the Expo web bundle and serve it locally on port `3000`:

```bash
npm run build
npm run start
```

Then open `http://localhost:3000` in your browser.

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run start:expo` | Starts Expo Metro dev server for Expo Go / simulators |
| `npm run build` | Exports the static web bundle into `dist/` |
| `npm run start` | Serves the built `dist/` bundle via Express on port `3000` |
| `npm run dev` | Builds `dist/` if missing and starts the local web server |
| `npm run lint` | Runs TypeScript strict check (`tsc --noEmit`) |

---

## Troubleshooting

- **QR code won't connect in Expo Go:** Run `npx expo start --tunnel` to bypass local firewall/router isolation.
- **Stale bundle or cache error:** Run `npx expo start -c` to clear Metro bundler cache.
- **`./gradlew` permission denied on macOS/Linux:** Run `chmod +x android/gradlew` before building.
