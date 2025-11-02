import { NativeEventEmitter, NativeModules, Platform } from "react-native";

const { YouTubeShortsModule } = NativeModules;

class YouTubeShortsDetector {
  constructor() {
    this.eventEmitter = null;
    this.listeners = new Map();
    this.isInitialized = false;

    if (Platform.OS === "android" && YouTubeShortsModule) {
      this.eventEmitter = new NativeEventEmitter(YouTubeShortsModule);
      this.isInitialized = true;
    }
  }

  /**
   * Check if accessibility permission is granted
   */
  async checkAccessibilityPermission() {
    if (!this.isInitialized) {
      return false;
    }

    try {
      return await YouTubeShortsModule.checkAccessibilityPermission();
    } catch (error) {
      console.error("Error checking accessibility permission:", error);
      return false;
    }
  }

  /**
   * Open accessibility settings
   */
  async openAccessibilitySettings() {
    if (!this.isInitialized) {
      throw new Error("YouTube Shorts detector not available on this platform");
    }

    try {
      return await YouTubeShortsModule.openAccessibilitySettings();
    } catch (error) {
      console.error("Error opening accessibility settings:", error);
      throw error;
    }
  }

  /**
   * Redirect user to YouTube home tab (away from Shorts)
   */
  async redirectToYouTubeHome() {
    if (!this.isInitialized) {
      throw new Error("YouTube Shorts detector not available on this platform");
    }

    try {
      return await YouTubeShortsModule.redirectToYouTubeHome();
    } catch (error) {
      console.error("Error redirecting to YouTube home:", error);
      throw error;
    }
  }

  /**
   * Enable or disable monitoring
   */
  async setMonitoring(enabled) {
    if (!this.isInitialized) {
      throw new Error("YouTube Shorts detector not available on this platform");
    }

    try {
      return await YouTubeShortsModule.setMonitoring(enabled);
    } catch (error) {
      console.error("Error setting monitoring state:", error);
      throw error;
    }
  }

  /**
   * Add listener for YouTube Shorts detection
   * @param {Function} callback - Function to call when YouTube Shorts is detected
   * @returns {Function} - Function to remove the listener
   */
  addShortsDetectionListener(callback) {
    if (!this.isInitialized) {
      console.warn("YouTube Shorts detector not available on this platform");
      return () => {};
    }

    console.log("🎧 Setting up YouTube Shorts detection listener");
    const listenerId = Date.now().toString();

    const subscription = this.eventEmitter.addListener(
      "SHORT_OPENED",
      (data) => {
        console.log("🎯 YouTube Shorts detected via native bridge:", data);
        callback(data);
      }
    );

    this.listeners.set(listenerId, subscription);

    // Return cleanup function
    return () => {
      const listener = this.listeners.get(listenerId);
      if (listener) {
        listener.remove();
        this.listeners.delete(listenerId);
        console.log("🔇 YouTube Shorts detection listener removed");
      }
    };
  }

  /**
   * Remove all listeners
   */
  removeAllListeners() {
    this.listeners.forEach((subscription) => {
      subscription.remove();
    });
    this.listeners.clear();
  }

  /**
   * Check if the detector is available on this platform
   */
  isAvailable() {
    return this.isInitialized;
  }
}

// Export singleton instance
export default new YouTubeShortsDetector();
