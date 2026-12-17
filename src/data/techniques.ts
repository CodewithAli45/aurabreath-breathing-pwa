import { BreathingTechnique } from '@/types';

export const PRESET_TECHNIQUES: BreathingTechnique[] = [
  {
    id: 'morning-8am-basic',
    name: '8AM Basic Exercise',
    subtitle: 'Gentle Full-Body Wake Up',
    description: 'A short beginner-friendly circuit to raise circulation, wake the joints and build a consistent morning habit. Move smoothly and stop if anything hurts.',
    category: 'energy',
    inhaleTime: 60,
    holdInTime: 45,
    exhaleTime: 45,
    holdOutTime: 40,
    recommendedCycles: 7,
    benefits: [
      'Wakes the body gently each morning',
      'Supports circulation, mobility and strength',
      'Builds a simple healthy daily habit'
    ],
    color: '#f59e0b',
    accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
    iconName: 'Sun'
  },
  {
    id: 'morning-stretch',
    name: 'Morning Stretch',
    subtitle: 'Mobility & Posture Reset',
    description: 'A gentle stretching sequence for the neck, shoulders, hips and lower back. Ease into each position and never force a stretch.',
    category: 'balance',
    inhaleTime: 30,
    holdInTime: 30,
    exhaleTime: 30,
    holdOutTime: 40,
    recommendedCycles: 8,
    benefits: [
      'Improves flexibility and posture',
      'Helps relieve morning stiffness',
      'Supports comfortable everyday movement'
    ],
    color: '#06b6d4',
    accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
    iconName: 'Activity'
  },
  {
    id: 'morning-yoga',
    name: 'Morning Yoga Flow',
    subtitle: 'Balance, Strength & Calm',
    description: 'A gentle Hatha-style flow to wake the body, improve balance and start the day with a calm mind. Move with your breath and avoid forcing poses.',
    category: 'balance',
    inhaleTime: 45,
    holdInTime: 45,
    exhaleTime: 45,
    holdOutTime: 60,
    recommendedCycles: 8,
    benefits: [
      'Builds balance, strength and flexibility',
      'Calms the mind before the day begins',
      'Supports healthy ageing and daily function'
    ],
    color: '#8b5cf6',
    accentGradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    iconName: 'Sparkles'
  },
  {
    id: '4-7-8-relaxing',
    name: '4-7-8 Relaxing Breath',
    subtitle: 'Nervous System Reset & Sleep Aid',
    description: 'Developed by Dr. Andrew Weil, this natural tranquilizer for the nervous system helps reduce anxiety, lower blood pressure, and fall asleep faster.',
    category: 'sleep',
    inhaleTime: 4,
    holdInTime: 7,
    exhaleTime: 8,
    holdOutTime: 0,
    recommendedCycles: 6,
    benefits: [
      'Reduces anxiety and emotional tension',
      'Promotes rapid sleep onset',
      'Lowers heart rate and blood pressure'
    ],
    color: '#14b8a6', // Teal
    accentGradient: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
    iconName: 'Moon'
  },
  {
    id: 'box-breathing',
    name: 'Box Breathing (4-4-4-4)',
    subtitle: 'Navy SEAL Tactical Focus',
    description: 'Used by elite athletes and military personnel to regain control, heighten focus, and manage acute stress under high pressure.',
    category: 'focus',
    inhaleTime: 4,
    holdInTime: 4,
    exhaleTime: 4,
    holdOutTime: 4,
    recommendedCycles: 8,
    benefits: [
      'Heightens concentration and alertness',
      'Quickly grounds racing thoughts',
      'Balances autonomic nervous system'
    ],
    color: '#8b5cf6', // Violet
    accentGradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    iconName: 'Square'
  },
  {
    id: 'coherent-5-5',
    name: 'Coherent Breathing (5-5)',
    subtitle: 'Heart Rate Variability Balance',
    description: 'Rhythmic equal breathing at 6 breaths per minute synchronizes heart, lungs, and brain for peak emotional harmony.',
    category: 'balance',
    inhaleTime: 5,
    holdInTime: 0,
    exhaleTime: 5,
    holdOutTime: 0,
    recommendedCycles: 10,
    benefits: [
      'Maximizes Heart Rate Variability (HRV)',
      'Fosters deep inner emotional equilibrium',
      'Sustains calm focus during work'
    ],
    color: '#06b6d4', // Cyan
    accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
    iconName: 'Activity'
  },
  {
    id: 'diaphragmatic-4-6',
    name: 'Diaphragmatic 4-6',
    subtitle: 'Vagus Nerve Stimulator',
    description: 'An extended exhale signals your body that you are completely safe, activating the vagus nerve and slowing down stress hormones.',
    category: 'calm',
    inhaleTime: 4,
    holdInTime: 0,
    exhaleTime: 6,
    holdOutTime: 0,
    recommendedCycles: 8,
    benefits: [
      'Activates vagal parasympathetic tone',
      'Eases gut tightness and physical tension',
      'Improves oxygen delivery to tissues'
    ],
    color: '#10b981', // Emerald
    accentGradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    iconName: 'Heart'
  },
  {
    id: 'anxiety-release-4-7',
    name: '7-11 Anxiety Release',
    subtitle: 'Rapid Calm & Panic Relief',
    description: 'Making the exhale substantially longer than the inhale creates a biological trigger that rapidly de-escalates panic and nervous energy.',
    category: 'calm',
    inhaleTime: 4,
    holdInTime: 1,
    exhaleTime: 7,
    holdOutTime: 0,
    recommendedCycles: 6,
    benefits: [
      'Halts panic response immediately',
      'Swells sense of grounded safety',
      'Calms overactive amygdala'
    ],
    color: '#f59e0b', // Amber
    accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    iconName: 'Zap'
  },
  {
    id: 'power-awaken-2-2',
    name: 'Morning Awakening (3-1-3-1)',
    subtitle: 'Natural Energy Boost',
    description: 'A invigorating rhythm that oxygenates the bloodstream and clears morning brain fog without caffeine.',
    category: 'energy',
    inhaleTime: 3,
    holdInTime: 1,
    exhaleTime: 3,
    holdOutTime: 1,
    recommendedCycles: 12,
    benefits: [
      'Boosts oxygen circulation',
      'Clear morning lethargy and brain fog',
      'Elevates natural vitality'
    ],
    color: '#ec4899', // Pink
    accentGradient: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
    iconName: 'Sun'
  },
  {
    id: 'kegel-pelvic-floor',
    name: 'Kegel Exercise',
    subtitle: 'Pelvic Floor Strength & Control',
    description: 'A guided squeeze-and-release pelvic floor routine. Tighten the muscles for 5 seconds, fully relax for 5 seconds, and repeat for 10 repetitions.',
    category: 'balance',
    inhaleTime: 5,
    holdInTime: 0,
    exhaleTime: 5,
    holdOutTime: 0,
    recommendedCycles: 10,
    benefits: [
      'Strengthens the muscles that support the bladder, rectum and uterus',
      'Improves bladder and bowel control',
      'Builds mind-muscle awareness with timed cues'
    ],
    color: '#f472b6', // Pink/Rose
    accentGradient: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
    iconName: 'Heart'
  }
];
