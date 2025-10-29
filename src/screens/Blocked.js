import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const Blocked = ({ navigation, route }) => {
  const { limitType = "daily" } = route?.params || {};

  const handleGoBack = () => {
    navigation.navigate("Dashboard");
  };

  const handleTakeBreak = () => {
    // Handle taking a break - could close the app or show break activities
    console.log("Taking a break");
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <View style={styles.blockIcon}>
          <View style={styles.blockIconInner}></View>
          <View style={styles.blockIconLine}></View>
        </View>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.title}>
          {limitType === "daily"
            ? "Daily Limit Reached!"
            : "Session Limit Reached!"}
        </Text>

        <Text style={styles.subtitle}>
          Time to take a break and focus on what matters most
        </Text>

        <View style={styles.messageContainer}>
          <Text style={styles.message}>
            You've reached your {limitType} limit for watching shorts.
            {"\n\n"}
            This is a great time to:
            {"\n"}• Focus on your work or studies
            {"\n"}• Take a walk outside
            {"\n"}• Connect with friends and family
            {"\n"}• Read a book
            {"\n"}• Practice a hobby
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {limitType === "daily" ? "30" : "5"}
            </Text>
            <Text style={styles.statLabel}>Minutes{"\n"}Watched</Text>
          </View>

          <View style={styles.statDivider}></View>

          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {limitType === "daily" ? "24h" : "1h"}
            </Text>
            <Text style={styles.statLabel}>Until{"\n"}Reset</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleTakeBreak}
        >
          <Text style={styles.primaryButtonText}>Take a Break</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={handleGoBack}>
          <Text style={styles.secondaryButtonText}>Back to Dashboard</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.motivationalText}>
        🌟 Every moment you resist endless scrolling is a victory! 🌟
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 20,
    paddingTop: 80,
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: 30,
  },
  blockIcon: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  blockIconInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: "#E74C3C",
  },
  blockIconLine: {
    position: "absolute",
    width: 70,
    height: 4,
    backgroundColor: "#E74C3C",
    transform: [{ rotate: "45deg" }],
  },
  contentContainer: {
    flex: 1,
    alignItems: "center",
    width: "100%",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#E74C3C",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#888",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  messageContainer: {
    backgroundColor: "#2a2a2a",
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
    width: "100%",
  },
  message: {
    fontSize: 14,
    color: "white",
    lineHeight: 20,
    textAlign: "left",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#2a2a2a",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    marginBottom: 30,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4A90E2",
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: "#888",
    textAlign: "center",
    lineHeight: 16,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#444",
    marginHorizontal: 20,
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#2ECC71",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 15,
    width: "80%",
    alignItems: "center",
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#4A90E2",
    width: "80%",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#4A90E2",
    fontSize: 16,
    fontWeight: "600",
  },
  motivationalText: {
    fontSize: 14,
    color: "#FFD700",
    textAlign: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
});

export default Blocked;
