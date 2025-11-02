import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import StorageService from "./storage";
import YouTubeShortsDetector from "./YouTubeShortsDetector";

const STORAGE_KEYS = {
  SESSION_START_TIME: "yscroll_session_start_time",
  LAST_SHORTS_ACCESS: "yscroll_last_shorts_access",
  COOLDOWN_END_TIME: "yscroll_cooldown_end_time",
  BLOCKED_UNTIL: "yscroll_blocked_until",
  SESSION_SHORTS_COUNT: "yscroll_session_shorts_count",
};

class LimitManager {
  constructor() {
    this.isBlocked = false;
    this.cooldownTimer = null;
    this.sessionTimer = null;
    this.onLimitReached = null;
    this.onCooldownEnd = null;
  }

  /**
   * Initialize the limit manager
   */
  async initialize() {
    try {
      // Check if we're currently in a blocked state
      await this.checkBlockedState();

      // Reset session if it's a new day
      await this.checkAndResetSession();

      console.log("LimitManager initialized");
    } catch (error) {
      console.error("Error initializing LimitManager:", error);
    }
  }

  /**
   * Handle when YouTube Shorts is detected
   */
  async handleShortsDetected() {
    try {
      const now = new Date();
      console.log("🎯 YouTube Shorts detected at:", now.toLocaleTimeString());

      // Check if we're currently blocked
      if (await this.isCurrentlyBlocked()) {
        console.log("🚫 Shorts access blocked - redirecting to YouTube home");
        await this.redirectToYouTubeHome();
        return;
      }

      console.log("✅ Shorts access allowed - updating counters");

      // Update usage counters
      await this.updateUsageCounters();

      // Check limits
      const limitStatus = await this.checkLimits();
      console.log("📊 Current limits status:", limitStatus);

      if (limitStatus.dailyExceeded) {
        console.log("🔴 Daily limit exceeded");
        await this.handleDailyLimitReached();
      } else if (limitStatus.sessionExceeded) {
        console.log("🟡 Session limit exceeded");
        await this.handleSessionLimitReached();
      } else {
        console.log("🟢 Within limits - continuing");
      }

      // Store last access time
      await AsyncStorage.setItem(
        STORAGE_KEYS.LAST_SHORTS_ACCESS,
        now.toISOString()
      );
    } catch (error) {
      console.error("❌ Error handling shorts detection:", error);
    }
  }

  /**
   * Update usage counters
   */
  async updateUsageCounters() {
    try {
      // Increment daily usage (1 minute per shorts view)
      await StorageService.incrementDailyUsage(1);

      // Increment session usage
      await StorageService.incrementSessionUsage(1);

      // Increment session shorts count
      const currentCount = await this.getSessionShortsCount();
      await AsyncStorage.setItem(
        STORAGE_KEYS.SESSION_SHORTS_COUNT,
        (currentCount + 1).toString()
      );
    } catch (error) {
      console.error("Error updating usage counters:", error);
    }
  }

  /**
   * Check current limits status
   */
  async checkLimits() {
    try {
      const [dailyUsage, sessionUsage, dailyLimit, sessionLimit] =
        await Promise.all([
          StorageService.getDailyUsage(),
          StorageService.getSessionUsage(),
          StorageService.getDailyLimit(),
          StorageService.getSessionLimit(),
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

  /**
   * Handle daily limit reached
   */
  async handleDailyLimitReached() {
    try {
      this.isBlocked = true;

      // Block until next day (midnight)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      await AsyncStorage.setItem(
        STORAGE_KEYS.BLOCKED_UNTIL,
        tomorrow.toISOString()
      );

      // Redirect to YouTube home
      await this.redirectToYouTubeHome();

      // Show alert
      Alert.alert(
        "Daily Limit Reached!",
        "You've reached your daily limit for YouTube Shorts. The app will reset at midnight.",
        [{ text: "OK" }]
      );

      // Notify callback
      if (this.onLimitReached) {
        this.onLimitReached("daily");
      }
    } catch (error) {
      console.error("Error handling daily limit:", error);
    }
  }

  /**
   * Handle session limit reached
   */
  async handleSessionLimitReached() {
    try {
      // Start 30-minute cooldown
      const cooldownEnd = new Date();
      cooldownEnd.setMinutes(cooldownEnd.getMinutes() + 30);

      await AsyncStorage.setItem(
        STORAGE_KEYS.COOLDOWN_END_TIME,
        cooldownEnd.toISOString()
      );

      // Redirect to YouTube home
      await this.redirectToYouTubeHome();

      // Show alert
      Alert.alert(
        "Session Limit Reached!",
        "You've reached your session limit. Take a 30-minute break before watching more Shorts.",
        [{ text: "OK" }]
      );

      // Start cooldown timer
      this.startCooldownTimer(cooldownEnd);

      // Notify callback
      if (this.onLimitReached) {
        this.onLimitReached("session");
      }
    } catch (error) {
      console.error("Error handling session limit:", error);
    }
  }

  /**
   * Start cooldown timer
   */
  startCooldownTimer(cooldownEnd) {
    if (this.cooldownTimer) {
      clearTimeout(this.cooldownTimer);
    }

    const now = new Date();
    const timeUntilEnd = cooldownEnd.getTime() - now.getTime();

    if (timeUntilEnd > 0) {
      this.cooldownTimer = setTimeout(async () => {
        await this.endCooldown();
      }, timeUntilEnd);
    }
  }

  /**
   * End cooldown period
   */
  async endCooldown() {
    try {
      // Reset session usage
      await StorageService.resetSessionUsage();
      await AsyncStorage.removeItem(STORAGE_KEYS.COOLDOWN_END_TIME);
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION_SHORTS_COUNT);

      console.log("Cooldown ended - session reset");

      // Notify callback
      if (this.onCooldownEnd) {
        this.onCooldownEnd();
      }
    } catch (error) {
      console.error("Error ending cooldown:", error);
    }
  }

  /**
   * Check if currently blocked
   */
  async isCurrentlyBlocked() {
    try {
      const [blockedUntil, cooldownEnd] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.BLOCKED_UNTIL),
        AsyncStorage.getItem(STORAGE_KEYS.COOLDOWN_END_TIME),
      ]);

      const now = new Date();

      // Check daily block
      if (blockedUntil) {
        const blockEnd = new Date(blockedUntil);
        if (now < blockEnd) {
          return true;
        } else {
          // Block expired, remove it
          await AsyncStorage.removeItem(STORAGE_KEYS.BLOCKED_UNTIL);
        }
      }

      // Check cooldown
      if (cooldownEnd) {
        const cooldownEndTime = new Date(cooldownEnd);
        if (now < cooldownEndTime) {
          return true;
        } else {
          // Cooldown expired, end it
          await this.endCooldown();
        }
      }

      return false;
    } catch (error) {
      console.error("Error checking blocked state:", error);
      return false;
    }
  }

  /**
   * Check blocked state on initialization
   */
  async checkBlockedState() {
    this.isBlocked = await this.isCurrentlyBlocked();
  }

  /**
   * Check and reset session if needed
   */
  async checkAndResetSession() {
    try {
      const sessionStart = await AsyncStorage.getItem(
        STORAGE_KEYS.SESSION_START_TIME
      );
      const now = new Date();

      if (!sessionStart) {
        // First session
        await AsyncStorage.setItem(
          STORAGE_KEYS.SESSION_START_TIME,
          now.toISOString()
        );
        return;
      }

      const sessionStartTime = new Date(sessionStart);
      const hoursSinceStart =
        (now.getTime() - sessionStartTime.getTime()) / (1000 * 60 * 60);

      // Reset session if more than 4 hours have passed
      if (hoursSinceStart > 4) {
        await StorageService.resetSessionUsage();
        await AsyncStorage.setItem(
          STORAGE_KEYS.SESSION_START_TIME,
          now.toISOString()
        );
        await AsyncStorage.removeItem(STORAGE_KEYS.SESSION_SHORTS_COUNT);
        console.log("Session reset after 4 hours");
      }
    } catch (error) {
      console.error("Error checking session reset:", error);
    }
  }

  /**
   * Get session shorts count
   */
  async getSessionShortsCount() {
    try {
      const count = await AsyncStorage.getItem(
        STORAGE_KEYS.SESSION_SHORTS_COUNT
      );
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.error("Error getting session shorts count:", error);
      return 0;
    }
  }

  /**
   * Redirect to YouTube home
   */
  async redirectToYouTubeHome() {
    try {
      await YouTubeShortsDetector.redirectToYouTubeHome();
    } catch (error) {
      console.error("Error redirecting to YouTube home:", error);
    }
  }

  /**
   * Get remaining cooldown time in minutes
   */
  async getRemainingCooldownTime() {
    try {
      const cooldownEnd = await AsyncStorage.getItem(
        STORAGE_KEYS.COOLDOWN_END_TIME
      );
      if (!cooldownEnd) return 0;

      const now = new Date();
      const endTime = new Date(cooldownEnd);
      const remainingMs = endTime.getTime() - now.getTime();

      return Math.max(0, Math.ceil(remainingMs / (1000 * 60)));
    } catch (error) {
      console.error("Error getting remaining cooldown time:", error);
      return 0;
    }
  }

  /**
   * Set callback for when limits are reached
   */
  setOnLimitReached(callback) {
    this.onLimitReached = callback;
  }

  /**
   * Set callback for when cooldown ends
   */
  setOnCooldownEnd(callback) {
    this.onCooldownEnd = callback;
  }

  /**
   * Manually reset session (for testing)
   */
  async resetSession() {
    try {
      await StorageService.resetSessionUsage();
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION_SHORTS_COUNT);
      await AsyncStorage.removeItem(STORAGE_KEYS.COOLDOWN_END_TIME);
      await AsyncStorage.setItem(
        STORAGE_KEYS.SESSION_START_TIME,
        new Date().toISOString()
      );

      if (this.cooldownTimer) {
        clearTimeout(this.cooldownTimer);
        this.cooldownTimer = null;
      }

      console.log("Session manually reset");
    } catch (error) {
      console.error("Error resetting session:", error);
    }
  }
}

// Export singleton instance
export default new LimitManager();
