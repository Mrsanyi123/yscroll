import React, { useEffect } from "react";
import { View, StyleSheet, Image } from "react-native";
import StorageService from "../services/storage";

const Logo = ({ navigation }) => {
  useEffect(() => {
    const checkSetupAndNavigate = async () => {
      try {
        // Check if user has completed the initial setup
        const isSetupCompleted = await StorageService.getSetupCompleted();
        
        setTimeout(() => {
          if (isSetupCompleted) {
            // User has completed setup, go directly to Dashboard
            navigation.replace("Dashboard");
          } else {
            // First time user, go to Welcome screen to start onboarding
            navigation.replace("Welcome");
          }
        }, 2000);
      } catch (error) {
        console.error("Error checking setup status:", error);
        // On error, default to Welcome screen
        setTimeout(() => {
          navigation.replace("Welcome");
        }, 2000);
      }
    };

    checkSetupAndNavigate();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image source={require("../../assets/logo.png")} style={styles.logo} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 250,
    height: 250,
    resizeMode: "contain",
  },
});

export default Logo;
