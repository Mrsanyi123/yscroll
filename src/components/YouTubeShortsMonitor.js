import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Alert, TouchableOpacity } from "react-native";
import YouTubeShortsDetector from "../services/YouTubeShortsDetector";
import LimitManager from "../services/LimitManager";
import StorageService from "../services/storage";

const YouTubeShortsMonitor = ({
  dailyLimit = 30,
  sessionLimit = 10,
  onLimitReached,
  onCooldownEnd,
}) => {
  const [shortsCount, setShortsCount] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [lastDetection, setLastDetection] = useState(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [cooldownMinutes, setCooldownMinutes] = useState(0);
  const [limitStatus, setLimitStatus] = useState({
    dailyUsage: 0,
    sessionUsage: 0,
    dailyLimit: 30,
    sessionLimit: 10,
    dailyProgress: 0,
    sessionProgress: 0,
  });

  const removeListenerRef = useRef(null);
  const cooldownIntervalRef = useRef(null);

  useEffect(() => {
    initializeMonitoring();

    return () => {
      stopMonitoring();
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }
    };
  }, []);

  const initializeMonitoring = async () => {
    try {
      // Initialize LimitManager
      await LimitManager.initialize();

      // Set up callbacks
      LimitManager.setOnLimitReached(handleLimitReached);
      LimitManager.setOnCooldownEnd(handleCooldownEnd);

      // Load current status
      await loadCurrentStatus();

      // Start monitoring
      await startMonitoring();
    } catch (error) {
      console.error("Error initializing monitoring:", error);
    }
  };

  const loadCurrentStatus = async () => {
    try {
      const [currentLimitStatus, blocked, cooldown] = await Promise.all([
        LimitManager.checkLimits(),
        LimitManager.isCurrentlyBlocked(),
        LimitManager.getRemainingCooldownTime(),
      ]);

      setLimitStatus(currentLimitStatus);
      setIsBlocked(blocked);
      setCooldownMinutes(cooldown);
      setShortsCount(currentLimitStatus.dailyUsage);
      setSessionCount(currentLimitStatus.sessionUsage);

      // Start cooldown countdown if needed
      if (cooldown > 0) {
        startCooldownCountdown();
      }
    } catch (error) {
      console.error("Error loading current status:", error);
    }
  };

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

  const handleShortsDetected = async (data) => {
    const now = new Date();
    setLastDetection(now);

    console.log("YouTube Shorts opened at:", now.toLocaleTimeString());

    // Let LimitManager handle the detection
    await LimitManager.handleShortsDetected();

    // Refresh status
    await loadCurrentStatus();
  };

  const handleLimitReached = (limitType) => {
    console.log(`${limitType} limit reached`);

    if (onLimitReached) {
      onLimitReached(limitType);
    }

    // Refresh status
    loadCurrentStatus();
  };

  const handleCooldownEnd = () => {
    console.log("Cooldown ended");
    setCooldownMinutes(0);
    setIsBlocked(false);

    if (onCooldownEnd) {
      onCooldownEnd();
    }

    // Refresh status
    loadCurrentStatus();
  };

  const startCooldownCountdown = () => {
    if (cooldownIntervalRef.current) {
      clearInterval(cooldownIntervalRef.current);
    }

    cooldownIntervalRef.current = setInterval(async () => {
      const remaining = await LimitManager.getRemainingCooldownTime();
      setCooldownMinutes(remaining);

      if (remaining <= 0) {
        clearInterval(cooldownIntervalRef.current);
        cooldownIntervalRef.current = null;
        setIsBlocked(false);
      }
    }, 60000); // Update every minute
  };

  const resetCounters = async () => {
    try {
      await LimitManager.resetSession();
      await loadCurrentStatus();

      Alert.alert("Session Reset", "Your session counters have been reset.", [
        { text: "OK" },
      ]);
    } catch (error) {
      console.error("Error resetting counters:", error);
    }
  };

  const getStatusColor = () => {
    if (isBlocked) return "#FF3B30"; // Red
    if (limitStatus.dailyProgress >= 80) return "#FF9500"; // Orange
    return "#34C759"; // Green
  };

  const getStatusText = () => {
    if (isBlocked) {
      if (cooldownMinutes > 0) {
        return `Cooldown: ${cooldownMinutes}m remaining`;
      }
      return "Blocked until midnight";
    }
    return isMonitoring ? "Monitoring Active" : "Monitoring Inactive";
  };

  const formatTime = (minutes) => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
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
        <Text style={styles.statusText}>{getStatusText()}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: getStatusColor() }]}>
            {limitStatus.dailyUsage}
          </Text>
          <Text style={styles.statLabel}>Today</Text>
          <Text style={styles.statLimit}>/ {limitStatus.dailyLimit}</Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: getStatusColor() }]}>
            {limitStatus.sessionUsage}
          </Text>
          <Text style={styles.statLabel}>Session</Text>
          <Text style={styles.statLimit}>/ {limitStatus.sessionLimit}</Text>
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
        <Text style={styles.progressLabel}>Daily Progress</Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(limitStatus.dailyProgress, 100)}%`,
                backgroundColor: getStatusColor(),
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round(limitStatus.dailyProgress)}% of daily limit
        </Text>
      </View>

      {cooldownMinutes > 0 && (
        <View style={styles.cooldownContainer}>
          <Text style={styles.cooldownTitle}>Cooldown Active</Text>
          <Text style={styles.cooldownTime}>
            {formatTime(cooldownMinutes)} remaining
          </Text>
          <Text style={styles.cooldownMessage}>
            Take a break and come back later!
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.resetButton]}
          onPress={resetCounters}
        >
          <Text style={styles.buttonText}>Reset Session</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.refreshButton]}
          onPress={loadCurrentStatus}
        >
          <Text style={styles.buttonText}>Refresh</Text>
        </TouchableOpacity>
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
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    textAlign: "center",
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
  cooldownContainer: {
    backgroundColor: "#fff3cd",
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ffeaa7",
  },
  cooldownTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#856404",
    marginBottom: 4,
  },
  cooldownTime: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#856404",
    marginBottom: 4,
  },
  cooldownMessage: {
    fontSize: 14,
    color: "#856404",
    textAlign: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  resetButton: {
    backgroundColor: "#FF6B6B",
  },
  refreshButton: {
    backgroundColor: "#4ECDC4",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default YouTubeShortsMonitor;
