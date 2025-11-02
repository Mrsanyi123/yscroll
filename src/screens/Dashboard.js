import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Svg, Circle } from "react-native-svg";
import StorageService from "../services/storage";
import LimitManager from "../services/LimitManager";

const Dashboard = ({ navigation }) => {
  const [isYScrollActive, setIsYScrollActive] = useState(true);
  const [currentUsage, setCurrentUsage] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(30);
  const [sessionUsage, setSessionUsage] = useState(0);
  const [sessionLimit, setSessionLimit] = useState(10);
  const [isBlocked, setIsBlocked] = useState(false);
  const [cooldownMinutes, setCooldownMinutes] = useState(0);

  useEffect(() => {
    loadDashboardData();

    // Set up interval to refresh data every minute
    const interval = setInterval(loadDashboardData, 60000);

    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      const [
        usage,
        limit,
        sessionUsageData,
        sessionLimitData,
        blocked,
        cooldown,
      ] = await Promise.all([
        StorageService.getDailyUsage(),
        StorageService.getDailyLimit(),
        StorageService.getSessionUsage(),
        StorageService.getSessionLimit(),
        LimitManager.isCurrentlyBlocked(),
        LimitManager.getRemainingCooldownTime(),
      ]);

      setCurrentUsage(usage);
      setDailyLimit(limit);
      setSessionUsage(sessionUsageData);
      setSessionLimit(sessionLimitData);
      setIsBlocked(blocked);
      setCooldownMinutes(cooldown);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
  };

  const CircularProgress = ({ current, total, size = 200 }) => {
    const strokeWidth = 12;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const progress = (current / total) * circumference;

    return (
      <View style={styles.circularProgressContainer}>
        <Svg width={size} height={size}>
          <Circle
            stroke="#333"
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <Circle
            stroke="#4A90E2"
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.progressTextContainer}>
          <View style={styles.numbersRow}>
            <Text style={styles.progressCurrent}>{current}</Text>
            <Text style={styles.progressSeparator}>/</Text>
            <Text style={styles.progressTotal}>{total}</Text>
          </View>
          <Text style={styles.progressUnit}>Minutes Watched</Text>
        </View>
      </View>
    );
  };

  const toggleYScroll = async () => {
    try {
      const newState = !isYScrollActive;
      setIsYScrollActive(newState);

      console.log(`YScroll ${newState ? "enabled" : "disabled"}`);

      Alert.alert(
        "YScroll Status",
        `YScroll monitoring has been ${newState ? "enabled" : "disabled"}.`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Error toggling YScroll:", error);
    }
  };

  const handleSupport = () => {
    Alert.alert(
      "Support YScroll",
      "Thank you for considering supporting YScroll! Your donations help us continue developing and improving the app.",
      [
        { text: "Maybe Later", style: "cancel" },
        { text: "Donate", onPress: () => console.log("Donate pressed") },
      ]
    );
  };

  const handleSettings = () => {
    Alert.alert("Settings", "Development Options", [
      {
        text: "Reset Onboarding",
        onPress: async () => {
          try {
            await StorageService.clearAllData();
            Alert.alert(
              "Reset Complete",
              "App data cleared. Restart the app to see onboarding flow.",
              [{ text: "OK" }]
            );
          } catch (error) {
            Alert.alert("Error", "Failed to reset data");
          }
        },
      },
      {
        text: "Change Limits",
        onPress: () => navigation.navigate("SetLimit"),
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logo}
          />
          <View style={styles.textContainer}>
            <Text style={styles.appName}>YScroll</Text>
            <Text style={styles.appSlogan}>
              Why Scroll, Get your work Done!
            </Text>
          </View>
        </View>
        <View style={styles.separatorLine} />

        <Text style={styles.greeting}>Good Afternoon, Sanyi! 👋</Text>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.progressCard}>
          <CircularProgress
            current={currentUsage}
            size={200}
            total={dailyLimit}
          />

          <Text style={styles.motivationalText}>
            🎉 Stay Focused and Keep it up!
          </Text>
        </View>

        <View style={styles.statusContainer}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              isYScrollActive && styles.statusButtonActive,
            ]}
            onPress={toggleYScroll}
          >
            <Text
              style={[
                styles.statusText,
                isYScrollActive && styles.statusTextActive,
              ]}
            >
              {isYScrollActive ? "ON" : "OFF"}
            </Text>
            <Text
              style={[
                styles.statusSubtext,
                isYScrollActive && styles.statusSubtextActive,
              ]}
            >
              YScroll is {isYScrollActive ? "Active" : "Inactive"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navButton} onPress={handleSupport}>
          <View style={styles.navIcon}>
            <View style={styles.supportIcon}>
              <Image
                source={require("../../assets/support.png")}
                style={styles.supportIconImage}
              />
            </View>
          </View>
          <Text style={styles.navText}>Support</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navButton} onPress={handleSettings}>
          <View style={styles.navIcon}>
            <View style={styles.settingsIcon}>
              <Image
                source={require("../../assets/setting.png")}
                style={styles.settingsIconImage}
              />
            </View>
          </View>
          <Text style={styles.navText}>Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 10,
  },
  logo: {
    width: 60,
    height: 60,
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  textContainer: {
    flexDirection: "column",
    marginLeft: 10,
  },

  appName: {
    fontSize: 30,
    fontWeight: "bold",
    color: "white",
  },

  appSlogan: {
    fontSize: 13,
    color: "white",
    fontWeight: "600",
    marginTop: -4,
  },
  separatorLine: {
    width: "100%",
    height: 1,
    backgroundColor: "white",
    marginTop: 10,
    marginBottom: 10,
  },
  greeting: {
    fontSize: 20,
    color: "white",
    fontWeight: "600",
    marginTop: 7,
  },
  mainContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  progressCard: {
    backgroundColor: "#2a2a2a",
    borderRadius: 20,
    padding: 30,
    marginBottom: 40,
    marginTop: -70,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    height: 330,
  },
  circularProgressContainer: {
    position: "relative",
    marginBottom: 30,
  },
  progressTextContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  numbersRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  progressCurrent: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#4A90E2",
  },

  progressSeparator: {
    fontSize: 35,
    color: "#666",
    marginHorizontal: 5,
  },

  progressTotal: {
    fontSize: 40,
    color: "#666",
    fontWeight: "bold",
  },

  progressUnit: {
    fontSize: 14,
    color: "#888",
    marginTop: 5,
    textAlign: "center",
  },

  motivationalText: {
    fontSize: 15,
    color: "white",
    textAlign: "center",
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  statusContainer: {
    alignItems: "center",
  },
  statusButton: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginTop: -28,
    marginBottom: -56,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#555",
  },
  statusButtonActive: {
    backgroundColor: "#2ECC71",
    borderColor: "#27AE60",
  },
  statusText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#888",
  },
  statusTextActive: {
    color: "white",
  },
  statusSubtext: {
    fontSize: 12,
    color: "#666",
    marginTop: 5,
  },
  statusSubtextActive: {
    color: "white",
  },
  bottomNavigation: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 60,
    paddingVertical: 20,
    paddingBottom: 60,
    borderTopWidth: 3,
    borderTopColor: "#333",
  },
  navButton: {
    alignItems: "center",
  },
  navIcon: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 5,
  },

  supportIconImage: {
    width: 30,
    height: 30,
    backgroundColor: "white",

    borderRadius: 15,
    position: "relative",
  },
  settingsIconImage: {
    width: 30,
    height: 30,
  },

  navText: {
    fontSize: 12,
    color: "#888",
  },
});

export default Dashboard;
