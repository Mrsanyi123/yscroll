import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Svg, Circle } from "react-native-svg";
import StorageService from "../services/storage";

const DAILY_MAX = 60;
const SESSION_MAX = 15;

const SetLimit = ({ navigation }) => {
  const [tab, setTab] = useState("daily");
  const [dailyLimit, setDailyLimit] = useState(30);
  const [sessionLimit, setSessionLimit] = useState(5);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCurrentLimits();
  }, []);

  const loadCurrentLimits = async () => {
    try {
      const [currentDailyLimit, currentSessionLimit] = await Promise.all([
        StorageService.getDailyLimit(),
        StorageService.getSessionLimit(),
      ]);

      setDailyLimit(currentDailyLimit);
      setSessionLimit(currentSessionLimit);
    } catch (error) {
      console.error("Error loading current limits:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = async () => {
    if (tab === "daily") {
      setTab("session");
    } else {
      // Save limits and navigate to dashboard
      try {
        await Promise.all([
          StorageService.setDailyLimit(dailyLimit),
          StorageService.setSessionLimit(sessionLimit),
          StorageService.setSetupCompleted(true), // Mark setup as completed
        ]);

        console.log(
          `Limits saved - Daily: ${dailyLimit}min, Session: ${sessionLimit}min`
        );
        console.log("Setup completed - user will go directly to Dashboard on next launch");
        navigation.navigate("Dashboard");
      } catch (error) {
        console.error("Error saving limits:", error);
        // Still navigate even if save fails, but try to mark setup complete
        try {
          await StorageService.setSetupCompleted(true);
        } catch (setupError) {
          console.error("Error marking setup complete:", setupError);
        }
        navigation.navigate("Dashboard");
      }
    }
  };

  const adjustLimit = (operation) => {
    const isDaily = tab === "daily";
    const value = isDaily ? dailyLimit : sessionLimit;
    const setter = isDaily ? setDailyLimit : setSessionLimit;
    const max = isDaily ? DAILY_MAX : SESSION_MAX;
    const min = isDaily ? 5 : 1;
    const step = isDaily ? 5 : 1;

    const updated =
      operation === "increase"
        ? Math.min(value + step, max)
        : Math.max(value - step, min);
    setter(updated);
  };

  const CircularProgress = ({ value, max }) => {
    const size = 200;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const rawProgress = (value / max) * circumference;
    const progress = Math.min(Math.max(rawProgress, 0), circumference);

    return (
      <View style={styles.circularContainer}>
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
          <Text style={styles.progressNumber}>{value}</Text>
          <Text style={styles.progressUnit}>
            {tab === "daily" ? "Minutes" : "Minutes"}
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Loading current settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={
            tab === "daily"
              ? require("../../assets/dailylimit.png")
              : require("../../assets/sessionlimit.png")
          }
          style={styles.limitIcon}
        />
        <Text style={styles.title}>
          Set {tab === "daily" ? "Daily" : "Session"} Limit
        </Text>
        <Text style={styles.subtitle}>
          {tab === "daily"
            ? "How many minutes of YouTube Shorts per day?"
            : "How many minutes of YouTube Shorts per session?"}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <CircularProgress
          value={tab === "daily" ? dailyLimit : sessionLimit}
          max={tab === "daily" ? DAILY_MAX : SESSION_MAX}
        />
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => adjustLimit("decrease")}
        >
          <Text style={styles.controlButtonText}>-</Text>
        </TouchableOpacity>

        <View style={styles.limitDisplay}>
          <Text style={styles.limitValue}>
            {tab === "daily" ? dailyLimit : sessionLimit}
          </Text>
          <Text style={styles.limitUnit}>Minutes</Text>
        </View>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => adjustLimit("increase")}
        >
          <Text style={styles.controlButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.rangeInfo}>
        <Text style={styles.rangeText}>
          Range: {tab === "daily" ? "5-60" : "1-15"} minutes
        </Text>
        {tab === "daily" && (
          <Text style={styles.recommendationText}>
            💡 Recommended: 15-30 minutes daily
          </Text>
        )}
        {tab === "session" && (
          <Text style={styles.recommendationText}>
            💡 Recommended: 3-10 minutes per session
          </Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {tab === "daily" ? "Next" : "Start Using YScroll"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabIndicator}>
        <View style={[styles.dot, tab === "daily" && styles.activeDot]} />
        <View style={[styles.dot, tab === "session" && styles.activeDot]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "white",
    fontSize: 16,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  limitIcon: {
    width: 120,
    height: 120,
    resizeMode: "contain",
    marginBottom: 20,

    marginTop: -30,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#888",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  progressContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  circularContainer: {
    position: "relative",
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
  progressNumber: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#4A90E2",
  },
  progressUnit: {
    fontSize: 14,
    color: "#888",
    marginTop: 5,
  },
  controlsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 30,
  },
  controlButtonText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4A90E2",
  },
  limitDisplay: {
    alignItems: "center",
    minWidth: 100,
  },
  limitValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
  },
  limitUnit: {
    fontSize: 14,
    color: "#888",
    marginTop: 5,
  },
  rangeInfo: {
    alignItems: "center",
    marginBottom: 40,
  },
  rangeText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: "#4A90E2",
    textAlign: "center",
    fontStyle: "italic",
  },
  buttonContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  nextButton: {
    backgroundColor: "#4A90E2",
    paddingHorizontal: 50,
    paddingVertical: 15,
    borderRadius: 25,
    width: "80%",
    alignItems: "center",
  },
  nextButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  tabIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 30,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#333",
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: "#4A90E2",
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});

export default SetLimit;
