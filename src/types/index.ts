export type BreathPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut' | 'idle' | 'complete';

export interface BreathingTechnique {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: 'calm' | 'focus' | 'sleep' | 'energy' | 'balance' | 'custom';
  inhaleTime: number; // in seconds
  holdInTime: number; // in seconds
  exhaleTime: number; // in seconds
  holdOutTime: number; // in seconds
  recommendedCycles: number;
  benefits: string[];
  color: string; // HSL / Hex for glowing theme
  accentGradient: string;
  iconName: string;
  isCustom?: boolean;
}

export interface SessionRecord {
  id: string;
  techniqueId: string;
  techniqueName: string;
  timestamp: string; // ISO string
  durationSeconds: number;
  cyclesCompleted: number;
  moodBefore?: string; // e.g. "Anxious", "Stressed", "Tired", "Calm", "Neutral"
  moodAfter?: string;  // e.g. "Peaceful", "Reenergized", "Focused", "Relaxed"
  rating?: number;     // 1 to 5 stars
  notes?: string;
}

export interface UserStats {
  totalMinutes: number;
  totalSessions: number;
  currentStreak: number;
  longestStreak: number;
  lastSessionDate: string | null; // YYYY-MM-DD
  badges: string[]; // IDs of unlocked badges
  dailyGoalMinutes: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export type AmbientSoundType = 'none' | 'waves' | 'rain' | 'binaural' | 'cosmic' | 'forest';

export interface AppPreferences {
  soundEnabled: boolean;
  chimeVolume: number; // 0 to 1
  ambientSound: AmbientSoundType;
  ambientVolume: number; // 0 to 1
  hapticsEnabled: boolean;
  darkMode: boolean;
  visualStyle: 'aurora' | 'minimal' | 'ring' | 'lotus';
  dailyGoalMinutes: number;
}
