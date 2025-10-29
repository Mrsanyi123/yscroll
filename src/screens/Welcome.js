import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

const Welcome = ({ navigation }) => {
  const handleGetStarted = () => {
    navigation.navigate("Auth");
  };

  return (
    <View style={styles.container}>
      <Image source={require("../../assets/logo.png")} style={styles.logo} />

      <View style={styles.contentContainer}>
        <Text style={styles.title}>Why Scroll,</Text>
        <Text style={styles.subtitle}>Get your work Done</Text>

        <View style={styles.illustrationContainer}>
          <Image
            source={require("../../assets/welcome.png")}
            style={styles.illustration}
          />
        </View>

        <Text style={styles.description}>
          This app is designed to save your time from{"\n"}
          the endless scroll and get your time back!
        </Text>

        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleGetStarted}
        >
          <Text style={styles.continueButtonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginBottom: 30,
    alignSelf: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 10,
    paddingTop: 60,
  },

  contentContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 30,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 25,
  },
  illustrationContainer: {
    height: 380,
    width: 380,
    justifyContent: "center",
    alignItems: "center",
  },
  illustration: {
    width: "90%",
    height: "90%",
    resizeMode: "contain",
    marginTop: -50,
  },
  description: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 20,
    marginTop: -50,
  },
  continueButton: {
    backgroundColor: "#4A90E2",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 40,
  },
  continueButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default Welcome;
