# Testing YouTube Shorts Detection

## 🚀 Build and Install

1. **Build the app:**
   ```bash
   npx expo prebuild --platform android --clear
   npx expo run:android
   ```

2. **Or use the build script:**
   ```bash
   ./build.sh
   ```

## 🔧 Setup Accessibility Service

1. **Enable the service:**
   - Go to Settings → Accessibility → Downloaded Apps
   - Find "YScroll - YouTube Shorts Monitor"
   - Toggle it ON and confirm

2. **Verify service is running:**
   - Check Android logs: `adb logcat | grep YScroll`
   - You should see: "YScroll Accessibility Service created"

## 🧪 Testing Detection

### Step 1: Monitor Logs
Open terminal and run:
```bash
adb logcat | grep -E "(YScroll|YTShorts)"
```

### Step 2: Test Detection
1. **Open YScroll app** - You should see:
   ```
   🎧 Setting up YouTube Shorts detection listener
   YScroll Accessibility Service created
   ```

2. **Open YouTube app** - You should see:
   ```
   YouTube event detected: [event_type]
   ```

3. **Navigate to Shorts** - You should see:
   ```
   ✅ Shorts detected
   Found Shorts view ID: com.google.android.youtube:id/reel_watch_fragment_root
   Shorts active → notifying React Native
   🎯 YouTube Shorts detected via native bridge: {timestamp: "...", packageName: "com.google.android.youtube"}
   🎯 YouTube Shorts detected at: [time]
   ✅ Shorts access allowed - updating counters
   📊 Current limits status: {dailyUsage: 1, sessionUsage: 1, ...}
   🟢 Within limits - continuing
   ```

## 🐛 Troubleshooting

### If No Detection:
1. **Check accessibility service is enabled**
2. **Restart both apps** (YScroll and YouTube)
3. **Check logs for errors:**
   ```bash
   adb logcat | grep -E "(ERROR|Exception)" | grep -i yscroll
   ```

### If Service Not Starting:
1. **Check manifest registration**
2. **Verify permissions in AndroidManifest.xml**
3. **Rebuild app completely:**
   ```bash
   npx expo prebuild --platform android --clear
   ```

### Common Issues:
- **"Service interrupted"** - Normal, service will restart
- **"Root node null"** - YouTube UI not ready, will retry
- **"Shorts not found after retries"** - Not on Shorts screen or UI changed

## 📊 Expected Behavior

### When Shorts Detected:
1. **First time:** Increments counters, shows progress
2. **Within limits:** Continues normally
3. **Session limit reached:** Shows alert, starts 30min cooldown
4. **Daily limit reached:** Shows alert, blocks until midnight

### When Blocked:
1. **Immediate redirect** to YouTube home tab
2. **Alert shown** explaining the limit
3. **Cooldown timer** starts (for session limits)

## 🎯 Success Indicators

✅ **Detection Working:**
- Logs show "✅ Shorts detected"
- React Native receives events
- Counters increment in Dashboard

✅ **Limits Working:**
- Alerts show when limits reached
- Redirection happens automatically
- Cooldown timer displays correctly

✅ **Service Stable:**
- No crashes in logs
- Service restarts after interruptions
- Events continue to fire consistently
