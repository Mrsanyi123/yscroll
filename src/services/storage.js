import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEYS = {
  DAILY_USAGE: "yscroll_daily_usage",
  SESSION_USAGE: "yscroll_session_usage",
  DAILY_LIMIT: "yscroll_daily_limit",
  SESSION_LIMIT: "yscroll_session_limit",
  LAST_RESET_DATE: "yscroll_last_reset_date",
  USAGE_HISTORY: "yscroll_usage_history",
  SETTINGS: "yscroll_settings",
  FIRST_LAUNCH: "yscroll_first_launch",
  SETUP_COMPLETED: "yscroll_setup_completed",
};

class StorageService {
  constructor() {
    this.initializeDefaults();
  }

  async initializeDefaults() {
    try {
      const isFirstLaunch = await this.getFirstLaunch();
      if (isFirstLaunch) {
        await this.setDailyLimit(30); // Default 30 minutes
        await this.setSessionLimit(10); // Default 10 minutes
        await this.setFirstLaunch(false);
      }

      // Check if we need to reset daily usage
      await this.checkAndResetDailyUsage();
    } catch (error) {
      console.error("Error initializing storage defaults:", error);
    }
  }

  // Usage tracking methods
  async getDailyUsage() {
    try {
      const usage = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_USAGE);
      return usage ? parseInt(usage, 10) : 0;
    } catch (error) {
      console.error("Error getting daily usage:", error);
      return 0;
    }
  }

  async setDailyUsage(minutes) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_USAGE, minutes.toString());
    } catch (error) {
      console.error("Error setting daily usage:", error);
    }
  }

  async incrementDailyUsage(minutes = 1) {
    try {
      const currentUsage = await this.getDailyUsage();
      const newUsage = currentUsage + minutes;
      await this.setDailyUsage(newUsage);

      // Also add to usage history
      await this.addUsageEntry(minutes);

      return newUsage;
    } catch (error) {
      console.error("Error incrementing daily usage:", error);
      return 0;
    }
  }

  async getSessionUsage() {
    try {
      const usage = await AsyncStorage.getItem(STORAGE_KEYS.SESSION_USAGE);
      return usage ? parseInt(usage, 10) : 0;
    } catch (error) {
      console.error("Error getting session usage:", error);
      return 0;
    }
  }

  async setSessionUsage(minutes) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SESSION_USAGE,
        minutes.toString()
      );
    } catch (error) {
      console.error("Error setting session usage:", error);
    }
  }

  async incrementSessionUsage(minutes = 1) {
    try {
      const currentUsage = await this.getSessionUsage();
      const newUsage = currentUsage + minutes;
      await this.setSessionUsage(newUsage);
      return newUsage;
    } catch (error) {
      console.error("Error incrementing session usage:", error);
      return 0;
    }
  }

  async resetSessionUsage() {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION_USAGE, "0");
    } catch (error) {
      console.error("Error resetting session usage:", error);
    }
  }

  // Limit management methods
  async getDailyLimit() {
    try {
      const limit = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_LIMIT);
      return limit ? parseInt(limit, 10) : 30; // Default 30 minutes
    } catch (error) {
      console.error("Error getting daily limit:", error);
      return 30;
    }
  }

  async setDailyLimit(minutes) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_LIMIT, minutes.toString());
    } catch (error) {
      console.error("Error setting daily limit:", error);
    }
  }

  async getSessionLimit() {
    try {
      const limit = await AsyncStorage.getItem(STORAGE_KEYS.SESSION_LIMIT);
      return limit ? parseInt(limit, 10) : 10; // Default 10 minutes
    } catch (error) {
      console.error("Error getting session limit:", error);
      return 10;
    }
  }

  async setSessionLimit(minutes) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SESSION_LIMIT,
        minutes.toString()
      );
    } catch (error) {
      console.error("Error setting session limit:", error);
    }
  }

  // Daily reset functionality
  async checkAndResetDailyUsage() {
    try {
      const today = new Date().toDateString();
      const lastResetDate = await AsyncStorage.getItem(
        STORAGE_KEYS.LAST_RESET_DATE
      );

      if (lastResetDate !== today) {
        // Reset daily usage for new day
        await this.setDailyUsage(0);
        await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESET_DATE, today);
        console.log("Daily usage reset for new day");
      }
    } catch (error) {
      console.error("Error checking/resetting daily usage:", error);
    }
  }

  // Usage history methods
  async addUsageEntry(minutes) {
    try {
      const history = await this.getUsageHistory();
      const today = new Date().toDateString();
      const timestamp = new Date().toISOString();

      const newEntry = {
        date: today,
        timestamp,
        minutes,
      };

      history.push(newEntry);

      // Keep only last 30 days of history
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const filteredHistory = history.filter(
        (entry) => new Date(entry.timestamp) > thirtyDaysAgo
      );

      await AsyncStorage.setItem(
        STORAGE_KEYS.USAGE_HISTORY,
        JSON.stringify(filteredHistory)
      );
    } catch (error) {
      console.error("Error adding usage entry:", error);
    }
  }

  async getUsageHistory() {
    try {
      const history = await AsyncStorage.getItem(STORAGE_KEYS.USAGE_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error("Error getting usage history:", error);
      return [];
    }
  }

  async getWeeklyUsage() {
    try {
      const history = await this.getUsageHistory();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const weeklyEntries = history.filter(
        (entry) => new Date(entry.timestamp) > sevenDaysAgo
      );

      // Group by date and sum minutes
      const dailyTotals = {};
      weeklyEntries.forEach((entry) => {
        if (dailyTotals[entry.date]) {
          dailyTotals[entry.date] += entry.minutes;
        } else {
          dailyTotals[entry.date] = entry.minutes;
        }
      });

      return dailyTotals;
    } catch (error) {
      console.error("Error getting weekly usage:", error);
      return {};
    }
  }

  // Settings methods
  async getSettings() {
    try {
      const settings = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return settings
        ? JSON.parse(settings)
        : {
            notificationsEnabled: true,
            soundEnabled: true,
            vibrationEnabled: true,
            strictMode: false,
            blockingEnabled: true,
          };
    } catch (error) {
      console.error("Error getting settings:", error);
      return {};
    }
  }

  async updateSettings(newSettings) {
    try {
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...newSettings };
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(updatedSettings)
      );
      return updatedSettings;
    } catch (error) {
      console.error("Error updating settings:", error);
      return {};
    }
  }

  // First launch detection
  async getFirstLaunch() {
    try {
      const firstLaunch = await AsyncStorage.getItem(STORAGE_KEYS.FIRST_LAUNCH);
      return firstLaunch === null; // If null, it's first launch
    } catch (error) {
      console.error("Error checking first launch:", error);
      return true;
    }
  }

  async setFirstLaunch(isFirst) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FIRST_LAUNCH, isFirst.toString());
    } catch (error) {
      console.error("Error setting first launch:", error);
    }
  }

  // Setup completion status
  async getSetupCompleted() {
    try {
      const completed = await AsyncStorage.getItem(
        STORAGE_KEYS.SETUP_COMPLETED
      );
      return completed === "true";
    } catch (error) {
      console.error("Error getting setup completion status:", error);
      return false;
    }
  }

  async setSetupCompleted(isCompleted) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETUP_COMPLETED,
        isCompleted.toString()
      );
    } catch (error) {
      console.error("Error setting setup completion status:", error);
    }
  }

  // Utility methods
  async getAllData() {
    try {
      const [
        dailyUsage,
        sessionUsage,
        dailyLimit,
        sessionLimit,
        usageHistory,
        settings,
        setupCompleted,
      ] = await Promise.all([
        this.getDailyUsage(),
        this.getSessionUsage(),
        this.getDailyLimit(),
        this.getSessionLimit(),
        this.getUsageHistory(),
        this.getSettings(),
        this.getSetupCompleted(),
      ]);

      return {
        dailyUsage,
        sessionUsage,
        dailyLimit,
        sessionLimit,
        usageHistory,
        settings,
        setupCompleted,
      };
    } catch (error) {
      console.error("Error getting all data:", error);
      return {};
    }
  }

  // Clear all data (for testing/reset purposes)
  async clearAllData() {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
      console.log("All app data cleared");
    } catch (error) {
      console.error("Error clearing all data:", error);
    }
  }

  // Check if limits are exceeded
  async checkLimits() {
    try {
      const [dailyUsage, sessionUsage, dailyLimit, sessionLimit] =
        await Promise.all([
          this.getDailyUsage(),
          this.getSessionUsage(),
          this.getDailyLimit(),
          this.getSessionLimit(),
        ]);

      return {
        dailyExceeded: dailyUsage >= dailyLimit,
        sessionExceeded: sessionUsage >= sessionLimit,
        dailyUsage,
        sessionUsage,
        dailyLimit,
        sessionLimit,
        dailyProgress: (dailyUsage / dailyLimit) * 100,
        sessionProgress: (sessionUsage / sessionLimit) * 100,
      };
    } catch (error) {
      console.error("Error checking limits:", error);
      return {
        dailyExceeded: false,
        sessionExceeded: false,
        dailyUsage: 0,
        sessionUsage: 0,
        dailyLimit: 30,
        sessionLimit: 10,
        dailyProgress: 0,
        sessionProgress: 0,
      };
    }
  }
}

// Export singleton instance
export default new StorageService();
