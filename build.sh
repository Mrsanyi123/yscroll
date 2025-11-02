#!/bin/bash

# YScroll Build Script
# This script builds the YScroll app for Android

echo "🚀 Starting YScroll build process..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Error: Failed to install dependencies"
        exit 1
    fi
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf android/app/build
rm -rf android/build

# Generate Android build files
echo "🔧 Generating Android build files..."
npx expo prebuild --platform android --clear
if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to generate Android build files"
    exit 1
fi

# Build the app
echo "🏗️ Building Android app..."
cd android
./gradlew assembleDebug
if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to build Android app"
    exit 1
fi

cd ..

# Check if APK was created
APK_PATH="android/app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
    echo "✅ Build successful!"
    echo "📱 APK location: $APK_PATH"
    echo ""
    echo "To install on device:"
    echo "adb install $APK_PATH"
    echo ""
    echo "To run on connected device:"
    echo "npx expo run:android"
else
    echo "❌ Error: APK not found at expected location"
    exit 1
fi

echo "🎉 YScroll build completed successfully!"
