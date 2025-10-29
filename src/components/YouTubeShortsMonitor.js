import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import YouTubeShortsDetector from "../services/YouTubeShortsDetector";

const YouTubeShortsMonitor = ({ dailyLimit = 30, sessionLimit = 10 }) => {
  const [shortsCount, setShortsCount] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [lastDetection, setLastDetection] = useState(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  const removeListenerRef = useRef(null);

  useEffect(() => {
    startMonitoring();

    return () => {
      stopMonitoring();
    };
  }, []);

  const startMonitoring = async () => {
    try {
      const hasPermission =
        await YouTubeShortsDetector.checkAccessibilityPermission();

      if (!hasPermission) {
        console.log("Accessibility permission not granted");
        return;
      }

      // Add listener for YouTube Shorts detection
      removeListenerRef.current =
        YouTubeShortsDetector.addShortsDetectionListener(handleShortsDetected);

      setIsMonitoring(true);
      console.log("YouTube Shorts monitoring started");
    } catch (error) {
      console.error("Error starting monitoring:", error);
    }
  };

  const stopMonitoring = () => {
    if (removeListenerRef.current) {
      removeListenerRef.current();
      removeListenerRef.current = null;
    }
    setIsMonitoring(false);
    console.log("YouTube Shorts monitoring stopped");
  };

  const handleShortsDetected = (data) => {
    const now = new Date();
    setLastDetection(now);
    setShortsCount((prev) => prev + 1);
    setSessionCount((prev) => prev + 1);

    console.log("YouTube Shorts opened at:", now.toLocaleTimeString());

    // Check limits and show alerts if needed
    checkLimits();
  };

  const checkLimits = () => {
    if (sessionCount >= sessionLimit) {
      Alert.alert(
        "Session Limit Reached",
        `You've opened YouTube Shorts ${sessionCount} times in this session. Consider taking a break!`,
        [{ text: "OK" }]
      );
    }

    if (shortsCount >= dailyLimit) {
      Alert.alert(
        "Daily Limit Reached",
        `You've reached your daily limit of ${dailyLimit} YouTube Shorts views. Time to focus on other activities!`,
        [{ text: "OK" }]
      );
    }
  };

  const resetCounters = () => {
    setShortsCount(0);
    setSessionCount(0);
    setLastDetection(null);
  };

  const getStatusColor = () => {
    if (shortsCount >= dailyLimit) return "#FF3B30"; // Red
    if (shortsCount >= dailyLimit * 0.8) return "#FF9500"; // Orange
    return "#34C759"; // Green
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>YouTube Shorts Monitor</Text>

      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusIndicator,
            { backgroundColor: getStatusColor() },
          ]}
        />
        <Text style={styles.statusText}>
          {isMonitoring ? "Monitoring Active" : "Monitoring Inactive"}
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{shortsCount}</Text>
          <Text style={styles.statLabel}>Today</Text>
          <Text style={styles.statLimit}>/ {dailyLimit}</Text>
        </View>

        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{sessionCount}</Text>
          <Text style={styles.statLabel}>Session</Text>
          <Text style={styles.statLimit}>/ {sessionLimit}</Text>
        </View>
      </View>

      {lastDetection && (
        <View style={styles.lastDetectionContainer}>
          <Text style={styles.lastDetectionLabel}>Last Detection:</Text>
          <Text style={styles.lastDetectionTime}>
            {lastDetection.toLocaleTimeString()}
          </Text>
        </View>
      )}

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min((shortsCount / dailyLimit) * 100, 100)}%`,
                backgroundColor: getStatusColor(),
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round((shortsCount / dailyLimit) * 100)}% of daily limit
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    margin: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#333",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    color: "#666",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  statLimit: {
    fontSize: 12,
    color: "#999",
  },
  lastDetectionContainer: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: "center",
  },
  lastDetectionLabel: {
    fontSize: 14,
    color: "#666",
  },
  lastDetectionTime: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginTop: 4,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e9ecef",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    textAlign: "center",
    fontSize: 12,
    color: "#666",
    marginTop: 8,
  },
});

export default YouTubeShortsMonitor;
