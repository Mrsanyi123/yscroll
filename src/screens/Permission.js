import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import YouTubeShortsDetector from "../services/YouTubeShortsDetector";

const Permission = ({ navigation }) => {
  const [hasAccessibilityPermission, setHasAccessibilityPermission] =
    useState(false);
  const [isCheckingPermission, setIsCheckingPermission] = useState(true);

  useEffect(() => {
    checkAccessibilityPermission();
  }, []);

  // Check permissions when screen comes into focus (e.g., returning from settings)
  useFocusEffect(
    React.useCallback(() => {
      checkAccessibilityPermission(true); // Auto-navigate if permission is granted
    }, [])
  );

  const checkAccessibilityPermission = async (shouldNavigate = false) => {
    setIsCheckingPermission(true);
    try {
      const permission =
        await YouTubeShortsDetector.checkAccessibilityPermission();
      setHasAccessibilityPermission(permission);

      // If permission is granted and we should navigate, go to SetLimit page
      if (permission && shouldNavigate) {
        navigation.navigate("SetLimit");
      }
    } catch (error) {
      console.error("Error checking accessibility permission:", error);
    } finally {
      setIsCheckingPermission(false);
    }
  };

  const handleEnableYScroll = async () => {
    if (hasAccessibilityPermission) {
      // If permission is already granted, proceed to next screen
      navigation.navigate("SetLimit");
      return;
    }

    try {
      await YouTubeShortsDetector.openAccessibilitySettings();

      Alert.alert(
        "Enable Accessibility Service",
        'Please find "YScroll - YouTube Shorts Monitor" in the accessibility settings and enable it. Then return to the app.',
        [
          {
            text: "I've enabled it",
            onPress: () => {
              setTimeout(() => {
                checkAccessibilityPermission(true); // Pass true to navigate after checking
              }, 1000);
            },
          },
          {
            text: "Cancel",
            style: "cancel",
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to open accessibility settings. Please enable it manually in your device settings."
      );
    }
  };

  const handleNeedHelp = () => {
    Alert.alert(
      "How to Enable YScroll",
      'To enable YScroll:\n\n1. Tap "Enable YScroll" below\n2. Find "YScroll - YouTube Shorts Monitor" in the list\n3. Toggle it ON\n4. Return to this app\n\nThis allows YScroll to detect when you open YouTube Shorts and help manage your usage.',
      [{ text: "Got it!" }]
    );
  };

  const getStepText = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return hasAccessibilityPermission
          ? "✅ Accessibility Enabled"
          : "Tap On Enable Button";
      case 2:
        return hasAccessibilityPermission
          ? "✅ YScroll Service Active"
          : "Find YScroll in Accessibility";
      case 3:
        return hasAccessibilityPermission
          ? " Why scroll online when you can do your job?✅ Ready to Monitor Shorts"
          : "Enable YScroll Service";
      default:
        return "";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../assets/enable.png")}
          style={styles.enableIcon}
        />
        <Text style={styles.title}>
          {hasAccessibilityPermission
            ? "YScroll is Ready!"
            : "Enable YScroll App"}
        </Text>
        {hasAccessibilityPermission && (
          <Text style={styles.subtitle}>
            YouTube Shorts monitoring is now active
          </Text>
        )}
      </View>

      <View style={styles.stepsContainer}>
        <View
          style={[
            styles.step,
            hasAccessibilityPermission && styles.stepCompleted,
          ]}
        >
          <View
            style={[
              styles.stepNumber,
              hasAccessibilityPermission && styles.stepNumberCompleted,
            ]}
          >
            <Text style={styles.stepNumberText}>
              {hasAccessibilityPermission ? "✓" : "1"}
            </Text>
          </View>
          <Text
            style={[
              styles.stepText,
              hasAccessibilityPermission && styles.stepTextCompleted,
            ]}
          >
            {getStepText(1)}
          </Text>
        </View>

        <View
          style={[
            styles.step,
            hasAccessibilityPermission && styles.stepCompleted,
          ]}
        >
          <View
            style={[
              styles.stepNumber,
              hasAccessibilityPermission && styles.stepNumberCompleted,
            ]}
          >
            <Text style={styles.stepNumberText}>
              {hasAccessibilityPermission ? "✓" : "2"}
            </Text>
          </View>
          <Text
            style={[
              styles.stepText,
              hasAccessibilityPermission && styles.stepTextCompleted,
            ]}
          >
            {getStepText(2)}
          </Text>
        </View>

        <View
          style={[
            styles.step,
            hasAccessibilityPermission && styles.stepCompleted,
          ]}
        >
          <View
            style={[
              styles.stepNumber,
              hasAccessibilityPermission && styles.stepNumberCompleted,
            ]}
          >
            <Text style={styles.stepNumberText}>
              {hasAccessibilityPermission ? "✓" : "3"}
            </Text>
          </View>
          <Text
            style={[
              styles.stepText,
              hasAccessibilityPermission && styles.stepTextCompleted,
            ]}
          >
            {getStepText(3)}
          </Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.enableButton,
            hasAccessibilityPermission && styles.enableButtonCompleted,
          ]}
          onPress={handleEnableYScroll}
          disabled={isCheckingPermission}
        >
          <Text
            style={[
              styles.enableButtonText,
              hasAccessibilityPermission && styles.enableButtonTextCompleted,
            ]}
          >
            {isCheckingPermission
              ? "Checking..."
              : hasAccessibilityPermission
              ? "Continue to Setup"
              : "Enable YScroll"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.helpButton} onPress={handleNeedHelp}>
          <Text style={styles.helpButtonText}>Need Help?</Text>
        </TouchableOpacity>

        {hasAccessibilityPermission && (
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={checkAccessibilityPermission}
          >
            <Text style={styles.refreshButtonText}>Refresh Status</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.disclaimer}>
        YScroll is secure and we do not collect your personal data. The
        accessibility service only monitors YouTube Shorts usage locally on your
        device.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 20,
    paddingTop: 60,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 60,
  },
  enableIcon: {
    width: 200,
    height: 200,
    marginTop: -30,
    resizeMode: "contain",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 16,
    color: "#4A90E2",
    textAlign: "center",
    marginTop: 8,
    fontWeight: "500",
  },
  stepsContainer: {
    width: "100%",
    marginBottom: 60,
    paddingHorizontal: 20,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#4A90E2",
  },
  stepCompleted: {
    backgroundColor: "rgba(46, 204, 113, 0.2)",
    borderLeftColor: "#2ECC71",
  },
  stepNumber: {
    width: 30,
    height: 30,
    backgroundColor: "#4A90E2",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  stepNumberCompleted: {
    backgroundColor: "#2ECC71",
  },
  stepNumberText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  stepText: {
    color: "white",
    fontSize: 16,
    flex: 1,
  },
  stepTextCompleted: {
    color: "#2ECC71",
    fontWeight: "600",
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    marginBottom: 30,
  },
  enableButton: {
    backgroundColor: "#4A90E2",
    paddingHorizontal: 50,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 20,
    width: "80%",
    alignItems: "center",
  },
  enableButtonCompleted: {
    backgroundColor: "#2ECC71",
  },
  enableButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  enableButtonTextCompleted: {
    color: "white",
  },
  helpButton: {
    paddingVertical: 10,
  },
  helpButtonText: {
    color: "#4A90E2",
    fontSize: 14,
    textDecorationLine: "underline",
  },
  refreshButton: {
    paddingVertical: 10,
    marginTop: 10,
  },
  refreshButtonText: {
    color: "#888",
    fontSize: 14,
  },
  disclaimer: {
    color: "#888",
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 16,
    paddingBottom: 30,
  },
});

export default Permission;
