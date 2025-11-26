# SwipeClean Android App

This directory contains the Android platform files for the SwipeClean app.

## Build Requirements

- Android Studio (latest version recommended)
- Android SDK API 33+
- Java 8 or higher
- Gradle (included with Android Studio)

## Build Instructions

### Prerequisites
1. Install Android Studio from https://developer.android.com/studio
2. Set up an Android emulator or connect a physical device via USB
3. Enable USB debugging on your device (if using physical device)

### Building the App

#### Option 1: Using npm scripts (Recommended)
```bash
# Build and sync the web app with Android
npm run android:build

# Open the project in Android Studio
npm run android:open

# Build and run directly (if emulator/device is connected)
npm run android:run
```

#### Option 2: Manual build process
```bash
# Build the web app
npm run build

# Sync the web assets with Android platform
npx cap sync android

# Open in Android Studio
npx cap open android
```

### Running the App

1. **Using Android Studio:**
   - Open the project using `npm run android:open`
   - Select an emulator or connected device
   - Click the Run button (green play icon)

2. **Using Command Line:**
   ```bash
   # List connected devices/emulators
   npx cap run android --list

   # Run on specific device
   npx cap run android --target=<device_id>
   ```

### Key Features Enabled

- ✅ **Storage Access:** App can read photos and videos from device storage
- ✅ **Camera Access:** Permission granted for potential future camera features
- ✅ **File Provider:** Secure file access for media operations
- ✅ **Modern Android Support:** Target SDK 33 with backward compatibility to SDK 22

### App Configuration

- **Package Name:** `com.swipeclean.app`
- **App Name:** `SwipeClean`
- **Target SDK:** 33 (Android 13)
- **Minimum SDK:** 22 (Android 5.1)

### Permissions Used

```xml
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
<uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.INTERNET" />
```

### Troubleshooting

1. **Build Errors:**
   - Make sure Android Studio is fully updated
   - Check that all required SDKs are installed via SDK Manager
   - Run `./gradlew clean` in the android directory

2. **Permission Issues:**
   - For Android 13+, the app will request permissions at runtime
   - Make sure to grant storage permissions when prompted

3. **Device Not Found:**
   - Enable USB debugging in Developer Options
   - Install device drivers if needed
   - Try `adb devices` to verify device detection

### Publishing to Play Store

When ready to publish:
1. Generate a signed APK or AAB in Android Studio
2. Create a Play Console account
3. Upload the signed bundle
4. Complete the store listing and privacy policy