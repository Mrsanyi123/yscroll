import StorageService from "./storage";
import LimitManager from "./LimitManager";
import YouTubeShortsDetector from "./YouTubeShortsDetector";

class AppInitializer {
  constructor() {
    this.isInitialized = false;
  }

  /**
   * Initialize all app services
   */
  async initialize() {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log("Initializing YScroll app services...");

      // Initialize storage service (this handles daily resets)
      await StorageService.initializeDefaults();

      // Initialize limit manager
      await LimitManager.initialize();

      // Check accessibility permission status
      const hasPermission =
        await YouTubeShortsDetector.checkAccessibilityPermission();
      console.log("Accessibility permission status:", hasPermission);

      this.isInitialized = true;
      console.log("YScroll app services initialized successfully");
    } catch (error) {
      console.error("Error initializing app services:", error);
      throw error;
    }
  }

  /**
   * Get initialization status
   */
  getInitializationStatus() {
    return this.isInitialized;
  }

  /**
   * Reset initialization (for testing)
   */
  reset() {
    this.isInitialized = false;
  }
}

// Export singleton instance
export default new AppInitializer();
