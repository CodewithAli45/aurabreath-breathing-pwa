import { SessionRecord, UserStats, BreathingTechnique, AppPreferences } from '@/types';
import { PRESET_TECHNIQUES } from '@/data/techniques';
import { ALL_BADGES } from '@/data/badges';

const SESSIONS_KEY = 'aurabreath_sessions';
const STATS_KEY = 'aurabreath_stats';
const CUSTOM_TECHNIQUES_KEY = 'aurabreath_custom';
const PREFERENCES_KEY = 'aurabreath_preferences';

export const DEFAULT_PREFERENCES: AppPreferences = {
  soundEnabled: true,
  chimeVolume: 0.6,
  ambientSound: 'none',
  ambientVolume: 0.4,
  hapticsEnabled: true,
  darkMode: true,
  visualStyle: 'aurora',
  dailyGoalMinutes: 10
};

export const DEFAULT_STATS: UserStats = {
  totalMinutes: 0,
  totalSessions: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastSessionDate: null,
  badges: [],
  dailyGoalMinutes: 10
};

// Utility to check if window is available
const isClient = typeof window !== 'undefined';

export const getStoredSessions = (): SessionRecord[] => {
  if (!isClient) return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveSessionRecord = (session: Omit<SessionRecord, 'id'>): { session: SessionRecord; newBadges: string[] } => {
  const sessions = getStoredSessions();
  const newSession: SessionRecord = {
    ...session,
    id: 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7)
  };

  const updatedSessions = [newSession, ...sessions];
  if (isClient) {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
  }

  // Update user statistics and streak
  const newBadges = updateStatsAfterSession(newSession);

  return { session: newSession, newBadges };
};

export const getStoredStats = (): UserStats => {
  if (!isClient) return DEFAULT_STATS;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
};

const updateStatsAfterSession = (session: SessionRecord): string[] => {
  const stats = getStoredStats();
  const sessionMinutes = Math.max(1, Math.round(session.durationSeconds / 60));
  const todayStr = new Date().toISOString().split('T')[0];
  
  let newStreak = stats.currentStreak;
  const lastDate = stats.lastSessionDate;

  if (!lastDate) {
    newStreak = 1;
  } else if (lastDate !== todayStr) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (lastDate === yesterdayStr) {
      newStreak += 1;
    } else {
      newStreak = 1; // reset streak if day missed
    }
  }

  const newTotalMinutes = stats.totalMinutes + sessionMinutes;
  const newTotalSessions = stats.totalSessions + 1;
  const newLongestStreak = Math.max(stats.longestStreak, newStreak);

  // Check unlocked badges
  const unlockedBadges = [...stats.badges];
  const newBadgesUnlocked: string[] = [];

  const checkAndUnlock = (badgeId: string, condition: boolean) => {
    if (condition && !unlockedBadges.includes(badgeId)) {
      unlockedBadges.push(badgeId);
      newBadgesUnlocked.push(badgeId);
    }
  };

  checkAndUnlock('first_session', newTotalSessions >= 1);
  checkAndUnlock('streak_3', newStreak >= 3);
  checkAndUnlock('streak_7', newStreak >= 7);
  checkAndUnlock('minutes_30', newTotalMinutes >= 30);
  checkAndUnlock('minutes_100', newTotalMinutes >= 100);

  const currentHour = new Date().getHours();
  checkAndUnlock('night_owl', currentHour >= 21 || currentHour <= 4);

  const updatedStats: UserStats = {
    ...stats,
    totalMinutes: newTotalMinutes,
    totalSessions: newTotalSessions,
    currentStreak: newStreak,
    longestStreak: newLongestStreak,
    lastSessionDate: todayStr,
    badges: unlockedBadges
  };

  if (isClient) {
    localStorage.setItem(STATS_KEY, JSON.stringify(updatedStats));
  }

  return newBadgesUnlocked;
};

// Custom Techniques Storage
export const getCustomTechniques = (): BreathingTechnique[] => {
  if (!isClient) return [];
  try {
    const raw = localStorage.getItem(CUSTOM_TECHNIQUES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveCustomTechnique = (tech: Omit<BreathingTechnique, 'id' | 'category' | 'isCustom'>): BreathingTechnique => {
  const current = getCustomTechniques();
  const newTech: BreathingTechnique = {
    ...tech,
    id: 'custom_' + Date.now(),
    category: 'custom',
    isCustom: true
  };
  const updated = [newTech, ...current];
  if (isClient) {
    localStorage.setItem(CUSTOM_TECHNIQUES_KEY, JSON.stringify(updated));
  }

  // Check badge for custom routine creation
  const stats = getStoredStats();
  if (!stats.badges.includes('custom_creator')) {
    stats.badges.push('custom_creator');
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  }

  return newTech;
};

export const deleteCustomTechnique = (id: string) => {
  const current = getCustomTechniques();
  const updated = current.filter(t => t.id !== id);
  if (isClient) {
    localStorage.setItem(CUSTOM_TECHNIQUES_KEY, JSON.stringify(updated));
  }
};

export const getAllTechniques = (): BreathingTechnique[] => {
  return [...PRESET_TECHNIQUES, ...getCustomTechniques()];
};

// App Preferences Storage
export const getStoredPreferences = (): AppPreferences => {
  if (!isClient) return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    return raw ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

export const savePreferences = (prefs: Partial<AppPreferences>): AppPreferences => {
  const current = getStoredPreferences();
  const updated = { ...current, ...prefs };
  if (isClient) {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(updated));
  }
  return updated;
};
