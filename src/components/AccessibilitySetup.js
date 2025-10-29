import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import YouTubeShortsDetector from '../services/YouTubeShortsDetector';

const AccessibilitySetup = ({ onPermissionGranted }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    setIsChecking(true);
    try {
      const permission = await YouTubeShortsDetector.checkAccessibilityPermission();
      setHasPermission(permission);
      if (permission && onPermissionGranted) {
        onPermissionGranted();
      }
    } catch (error) {
      console.error('Error checking permission:', error);
    } finally {
      setIsChecking(false);
    }
  };

  const handleOpenSettings = async () => {
    try {
      await YouTubeShortsDetector.openAccessibilitySettings();
      
      Alert.alert(
        'Enable Accessibility Service',
        'Please find "YScroll - YouTube Shorts Monitor" in the list and enable it. Then return to the app.',
        [
          {
            text: 'I\'ve enabled it',
            onPress: () => {
              setTimeout(checkPermission, 1000); // Check again after a delay
            },
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to open accessibility settings');
    }
  };

  if (Platform.OS !== 'android') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Platform Not Supported</Text>
        <Text style={styles.description}>
          YouTube Shorts detection is only available on Android devices.
        </Text>
      </View>
    );
  }

  if (!YouTubeShortsDetector.isAvailable()) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Service Not Available</Text>
        <Text style={styles.description}>
          YouTube Shorts detection service is not available on this device.
        </Text>
      </View>
    );
  }

  if (isChecking) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Checking Permissions...</Text>
      </View>
    );
  }

  if (hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>✅ Accessibility Service Enabled</Text>
        <Text style={styles.description}>
          YScroll can now detect when you open YouTube Shorts and help manage your usage.
        </Text>
        <TouchableOpacity style={styles.button} onPress={checkPermission}>
          <Text style={styles.buttonText}>Refresh Status</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enable Accessibility Service</Text>
      <Text style={styles.description}>
        To monitor YouTube Shorts usage, YScroll needs accessibility permission. 
        This allows the app to detect when you open YouTube Shorts.
      </Text>
      
      <View style={styles.stepsContainer}>
        <Text style={styles.stepTitle}>Steps to enable:</Text>
        <Text style={styles.step}>1. Tap "Open Settings" below</Text>
        <Text style={styles.step}>2. Find "YScroll - YouTube Shorts Monitor"</Text>
        <Text style={styles.step}>3. Toggle it ON</Text>
        <Text style={styles.step}>4. Return to this app</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleOpenSettings}>
        <Text style={styles.buttonText}>Open Settings</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={checkPermission}>
        <Text style={styles.secondaryButtonText}>Check Again</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    margin: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    color: '#333',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
    textAlign: 'center',
    color: '#666',
  },
  stepsContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  step: {
    fontSize: 14,
    marginBottom: 4,
    color: '#555',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
});

export default AccessibilitySetup;
