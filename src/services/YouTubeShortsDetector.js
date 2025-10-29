import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

const { YouTubeShortsModule } = NativeModules;

class YouTubeShortsDetector {
  constructor() {
    this.eventEmitter = null;
    this.listeners = new Map();
    this.isInitialized = false;
    
    if (Platform.OS === 'android' && YouTubeShortsModule) {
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
      console.error('Error checking accessibility permission:', error);
      return false;
    }
  }

  /**
   * Open accessibility settings for the user to enable the service
   */
  async openAccessibilitySettings() {
    if (!this.isInitialized) {
      throw new Error('YouTube Shorts detector not available on this platform');
    }
    
    try {
      return await YouTubeShortsModule.openAccessibilitySettings();
    } catch (error) {
      console.error('Error opening accessibility settings:', error);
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
      console.warn('YouTube Shorts detector not available on this platform');
      return () => {};
    }

    const listenerId = Date.now().toString();
    
    const subscription = this.eventEmitter.addListener('SHORT_OPENED', (data) => {
      console.log('YouTube Shorts detected:', data);
      callback(data);
    });

    this.listeners.set(listenerId, subscription);

    // Return cleanup function
    return () => {
      const listener = this.listeners.get(listenerId);
      if (listener) {
        listener.remove();
        this.listeners.delete(listenerId);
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
