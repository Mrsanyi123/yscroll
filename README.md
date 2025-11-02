# YScroll - YouTube Shorts Limit Manager

YScroll is a React Native app designed to help users manage and limit their YouTube Shorts consumption by automatically detecting when YouTube Shorts is opened and enforcing daily and session limits.

## Features

### Core Functionality

- **Automatic YouTube Shorts Detection**: Uses Android accessibility service to detect when YouTube Shorts is opened
- **Daily Limits**: Set a daily limit for YouTube Shorts viewing (in minutes)
- **Session Limits**: Set a session limit to prevent binge-watching
- **30-Minute Cooldown**: After reaching session limit, users must wait 30 minutes before watching more Shorts
- **Automatic Redirection**: When limits are reached, users are automatically redirected to YouTube's main tab
- **Daily Reset**: Limits automatically reset at midnight
- **Real-time Monitoring**: Live tracking of usage with visual progress indicators

### User Interface

- **Onboarding Flow**: Welcome screen, permission setup, and limit configuration
- **Dashboard**: Real-time monitoring with circular progress indicators
- **Limit Configuration**: Easy-to-use interface for setting daily and session limits
- **Blocked Screen**: Informative screen shown when limits are reached
- **Cooldown Display**: Shows remaining cooldown time with countdown

## Technical Architecture

### React Native Components

- **App.js**: Main app component with service initialization
- **Navigation**: Stack-based navigation between screens
- **Dashboard**: Main monitoring interface
- **YouTubeShortsMonitor**: Real-time monitoring component
- **Permission**: Accessibility permission setup
- **SetLimit**: Limit configuration interface
- **Blocked**: Limit reached notification screen

### Services

- **LimitManager**: Core service managing limits, cooldowns, and user redirection
- **StorageService**: Handles data persistence using AsyncStorage
- **YouTubeShortsDetector**: React Native bridge to Android accessibility service
- **AppInitializer**: Initializes all services on app startup

### Android Native Components

- **YScrollAccessibilityService**: Android accessibility service that detects YouTube Shorts
- **YouTubeShortsModule**: React Native bridge module
- **YouTubeShortsPackage**: Package registration for React Native

## Setup Instructions

### Prerequisites

- Node.js and npm
- React Native development environment
- Android Studio and Android SDK
- Physical Android device (accessibility services don't work in emulators)

### Installation

1. **Clone and Install Dependencies**

   ```bash
   cd yscroll
   npm install
   ```

2. **Generate Android Build**

   ```bash
   npx expo prebuild --platform android
   ```

3. **Build and Install**
   ```bash
   npx expo run:android
   ```

### First-Time Setup

1. **Launch the App**: Open YScroll on your Android device
2. **Complete Onboarding**: Follow the welcome flow
3. **Enable Accessibility Service**:
   - Tap "Enable YScroll" in the permission screen
   - Navigate to Settings → Accessibility → Downloaded Apps
   - Find "YScroll - YouTube Shorts Monitor"
   - Toggle it ON and confirm
4. **Set Your Limits**: Configure daily and session limits
5. **Start Monitoring**: The app will now monitor YouTube Shorts usage

## How It Works

### Detection Process

1. The accessibility service monitors the YouTube app for specific indicators
2. When YouTube Shorts is detected, it triggers the limit management system
3. Usage counters are updated and limits are checked
4. If limits are exceeded, users are redirected to YouTube's main tab

### Limit Management

- **Daily Limit**: Tracks total minutes watched per day, resets at midnight
- **Session Limit**: Tracks continuous usage, resets after 30-minute cooldown
- **Cooldown System**: Prevents immediate re-access after session limit
- **Blocking**: Prevents Shorts access when daily limit is reached

### Data Storage

- All data is stored locally using AsyncStorage
- Usage history is maintained for analytics
- Settings and limits are persisted between app sessions

## Configuration

### Default Limits

- Daily Limit: 30 minutes
- Session Limit: 10 minutes
- Cooldown Duration: 30 minutes
- Session Reset: 4 hours of inactivity

### Customization

Users can adjust limits through the Settings screen:

- Daily: 5-60 minutes (5-minute increments)
- Session: 1-15 minutes (1-minute increments)

## Troubleshooting

### Common Issues

1. **Shorts Not Being Detected**

   - Ensure accessibility service is enabled
   - Check that YouTube app is updated
   - Restart both apps

2. **Permission Issues**

   - Go to Settings → Accessibility → Downloaded Apps
   - Ensure "YScroll - YouTube Shorts Monitor" is enabled
   - Grant all requested permissions

3. **App Not Working After Update**
   - Disable and re-enable the accessibility service
   - Clear app cache and restart

### Debug Information

- Check Android logs: `adb logcat | grep YScroll`
- Monitor React Native logs: `npx react-native log-android`

## Development

### Project Structure

```
yscroll/
├── src/
│   ├── components/          # Reusable UI components
│   ├── screens/            # App screens
│   ├── services/           # Business logic services
│   └── navigation.js       # Navigation configuration
├── android/
│   └── app/src/main/java/com/yscroll/  # Android native code
└── assets/                 # Images and resources
```

### Key Files

- `src/services/LimitManager.js`: Core limit management logic
- `src/components/YouTubeShortsMonitor.js`: Real-time monitoring UI
- `android/.../YScrollAccessibilityService.java`: YouTube detection service
- `android/.../YouTubeShortsModule.java`: React Native bridge

## Privacy & Permissions

### Required Permissions

- **Accessibility Service**: To detect YouTube Shorts usage
- **System Alert Window**: For overlay notifications (if implemented)
- **Internet**: For app functionality

### Data Privacy

- All data is stored locally on the device
- No personal information is transmitted to external servers
- Usage data is only used for limit enforcement

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on a physical Android device
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

- Check the troubleshooting section above
- Review the accessibility setup guide
- Contact the development team

---

**Note**: This app requires Android accessibility permissions to function properly. It only monitors YouTube app usage and does not collect or transmit personal data.
