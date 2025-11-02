import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./navigation";
import AppInitializer from "./services/AppInitializer";

export default function App() {
  useEffect(() => {
    // Initialize app services
    const initializeApp = async () => {
      try {
        await AppInitializer.initialize();
      } catch (error) {
        console.error("Failed to initialize app:", error);
      }
    };

    initializeApp();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#1a1a1a" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}
