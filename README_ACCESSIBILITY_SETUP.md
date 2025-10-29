# YScroll - YouTube Shorts Accessibility Service Setup

This guide explains how to set up the YouTube Shorts detection accessibility service for your YScroll app.

## Overview

The accessibility service allows YScroll to detect when users open YouTube Shorts, enabling features like:

- Usage tracking and limits
- Time-based restrictions
- Screen time monitoring
- Automatic blocking when limits are reached

## Files Created

### Android Native Module Files

- `android/app/src/main/java/com/yscroll/YouTubeShortsService.kt` - Main accessibility service
- `android/app/src/main/java/com/yscroll/YouTubeShortsModule.kt` - React Native bridge module
- `android/app/src/main/java/com/yscroll/YouTubeShortsPackage.kt` - Package registration
- `android/app/src/main/java/com/yscroll/MainApplication.kt` - Application configuration
- `android/app/src/main/AndroidManifest.xml` - Manifest with service declaration
- `android/app/src/main/res/xml/accessibility_service_config.xml` - Service configuration
- `android/app/src/main/res/values/strings.xml` - String resources

### React Native Integration Files

- `src/services/YouTubeShortsDetector.js` - Service for handling detection events
- `src/components/AccessibilitySetup.js` - Component for setting up permissions
- `src/components/YouTubeShortsMonitor.js` - Example monitoring component

## Setup Instructions

### 1. Convert to Custom Development Build

Since Expo doesn't support accessibility services out of the box, you'll need to create a custom development build:

```bash
# Install Expo CLI if you haven't already
npm install -g @expo/cli

# Create a development build
npx expo install expo-dev-client

# Generate native directories
npx expo prebuild --platform android

# Build the development client
npx expo run:android
```

### 2. Build Configuration

The `app.json` has been updated with the necessary Android permissions:

- `android.permission.INTERNET`
- `android.permission.SYSTEM_ALERT_WINDOW`
- `android.permission.BIND_ACCESSIBILITY_SERVICE`

### 3. Using the Accessibility Service

#### Basic Setup Component

```jsx
import React from "react";
import { View } from "react-native";
import AccessibilitySetup from "./src/components/AccessibilitySetup";

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <AccessibilitySetup
        onPermissionGranted={() => {
          console.log("Accessibility permission granted!");
        }}
      />
    </View>
  );
}
```

#### Monitoring YouTube Shorts

```jsx
import React from "react";
import { View } from "react-native";
import YouTubeShortsMonitor from "./src/components/YouTubeShortsMonitor";

export default function MonitoringScreen() {
  return (
    <View style={{ flex: 1 }}>
      <YouTubeShortsMonitor dailyLimit={30} sessionLimit={10} />
    </View>
  );
}
```

#### Manual Integration

```jsx
import React, { useEffect } from 'react';
import YouTubeShortsDetector from './src/services/YouTubeShortsDetector';

export default function MyComponent() {
  useEffect(() => {
    // Check if accessibility permission is granted
    const checkPermission = async () => {
      const hasPermission = await YouTubeShortsDetector.checkAccessibilityPermission();
      if (!hasPermission) {
        // Open settings to enable the service
        await YouTubeShortsDetector.openAccessibilitySettings();
      }
    };

    // Add listener for YouTube Shorts detection
    const removeListener = YouTubeShortsDetector.addShortsDetectionListener((data) => {
      console.log('YouTube Shorts detected!', data);
      // Handle the detection event
      // - Start timer
      // - Increment counter
      // - Check limits
      // - Show blocking overlay if needed
    });

    checkPermission();

    return () => {
      removeListener(); // Cleanup listener
    };
  }, []);

  return (
    // Your component JSX
  );
}
```

## How It Works

### 1. Accessibility Service Detection

The `YouTubeShortsService` monitors accessibility events from the YouTube app and detects when Shorts are opened by checking:

- Window state changes
- Class names containing "shorts", "ShortsActivity", "ReelWatchActivity", etc.
- Content descriptions mentioning "shorts"

### 2. React Native Bridge

The `YouTubeShortsModule` provides methods to:

- Check if accessibility permission is granted
- Open accessibility settings
- Send events from the accessibility service to React Native

### 3. Event Handling

When YouTube Shorts is detected, the service sends a `SHORT_OPENED` event to React Native with timestamp data.

## User Setup Process

### For End Users:

1. **Install the app** with the custom development build
2. **Open the app** and navigate to the accessibility setup screen
3. **Tap "Open Settings"** to go to Android accessibility settings
4. **Find "YScroll - YouTube Shorts Monitor"** in the accessibility services list
5. **Toggle it ON** and confirm the permission
6. **Return to the app** - the service will now detect YouTube Shorts usage

### Accessibility Settings Path:

`Settings → Accessibility → Downloaded Apps → YScroll - YouTube Shorts Monitor`

## Testing

To test the accessibility service:

1. Enable the service in accessibility settings
2. Open your YScroll app with monitoring enabled
3. Open YouTube and navigate to Shorts
4. Check the app logs or monitoring component for detection events

## Troubleshooting

### Service Not Detecting

- Ensure the accessibility service is enabled in Android settings
- Check that the YouTube app package name is correct (`com.google.android.youtube`)
- Verify the service is running by checking Android logs: `adb logcat | grep YouTubeShortsService`

### Permission Issues

- Make sure all required permissions are declared in AndroidManifest.xml
- Check that the service is properly registered in the manifest
- Verify the accessibility service configuration XML is correct

### React Native Bridge Issues

- Ensure the native module is properly registered in MainApplication.kt
- Check that the package is added to the packages list
- Verify the module name matches between Kotlin and JavaScript

## Security and Privacy

The accessibility service:

- Only monitors the YouTube app (specified in configuration)
- Does not collect or store personal data
- Only detects when Shorts are opened, not content viewed
- Runs locally on the device
- Can be disabled at any time in Android settings

## Limitations

- Android only (iOS doesn't support similar accessibility features)
- Requires custom development build (not compatible with Expo Go)
- May need updates if YouTube changes their app structure
- Requires user to manually enable accessibility permission

## Next Steps

After setting up the accessibility service, you can:

1. Integrate it with your existing limit tracking system
2. Add overlay blocking when limits are reached
3. Implement usage analytics and reporting
4. Create parental controls and family sharing features
