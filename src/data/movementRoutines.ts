export interface MovementStep {
  label: string;
  title: string;
  instruction: string;
  seconds: number;
}

export interface MovementRoutine {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  color: string;
  accentGradient: string;
  dailyNote: string;
  steps: MovementStep[];
}

export const MOVEMENT_ROUTINES: Record<string, MovementRoutine> = {
  'morning-8am-basic': {
    id: 'morning-8am-basic',
    name: '8AM Basic Exercise',
    subtitle: 'Gentle Full-Body Wake Up',
    description: 'A short beginner-friendly circuit to raise circulation, wake the joints and build a consistent morning habit. Move smoothly and stop if anything hurts.',
    color: '#f59e0b',
    accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
    dailyNote: 'Best after waking, before breakfast. Start easy and build gradually over several weeks.',
    steps: [
      { label: 'Warm up', title: 'March in place', instruction: 'Stand tall and march gently for 60 seconds. Swing your arms naturally and breathe steadily.', seconds: 60 },
      { label: 'Strength', title: 'Bodyweight squats', instruction: 'Feet hip-width. Sit your hips back and bend your knees, then stand tall. Do 8 slow repetitions.', seconds: 45 },
      { label: 'Strength', title: 'Wall push-ups', instruction: 'Hands on a wall at shoulder height. Bend your elbows and lower your chest, then press back. Do 8 repetitions.', seconds: 45 },
      { label: 'Hips', title: 'Hip circles', instruction: 'Hands on hips. Circle your hips slowly 8 times each direction to loosen the lower back and hips.', seconds: 40 },
      { label: 'Cardio', title: 'Step jacks', instruction: 'Step one foot out and raise the opposite arm, then switch. Keep it light and rhythmic for 60 seconds.', seconds: 60 },
      { label: 'Core', title: 'Dead bug', instruction: 'Lie on your back with knees bent. Slowly extend opposite arm and leg, return, and alternate for 8 reps per side.', seconds: 45 },
      { label: 'Cool down', title: 'Easy walk', instruction: 'Walk slowly for 60 seconds. Let your breathing settle and notice how your body feels.', seconds: 60 }
    ]
  },
  'morning-stretch': {
    id: 'morning-stretch',
    name: 'Morning Stretch',
    subtitle: 'Mobility & Posture Reset',
    description: 'A gentle stretching sequence for the neck, shoulders, hips and lower back. Ease into each position and never force a stretch.',
    color: '#06b6d4',
    accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
    dailyNote: 'Do slowly after waking or after exercise. Hold each stretch without bouncing.',
    steps: [
      { label: 'Neck', title: 'Neck rotation', instruction: 'Sit upright. Slowly turn your head to the left, then right. Keep the movement comfortable.', seconds: 30 },
      { label: 'Neck', title: 'Neck stretch', instruction: 'Hold one shoulder down and gently tilt your head to the opposite side. Repeat on the other side.', seconds: 30 },
      { label: 'Upper body', title: 'Overhead reach', instruction: 'Stand tall, reach both arms overhead and lengthen your spine. Breathe slowly.', seconds: 30 },
      { label: 'Upper body', title: 'Chest opener', instruction: 'Place a hand on a wall, step forward gently and turn your chest away. Repeat on the other side.', seconds: 40 },
      { label: 'Spine', title: 'Side bend', instruction: 'Stand with feet hip-width. Reach one arm overhead and lean gently to the opposite side. Repeat both sides.', seconds: 40 },
      { label: 'Hips', title: 'Seated hip stretch', instruction: 'Sit tall, cross one ankle over the opposite knee and gently fold forward. Repeat both sides.', seconds: 45 },
      { label: 'Legs', title: 'Calf stretch', instruction: 'Hands on a wall, step one foot back and press the heel down. Repeat both sides.', seconds: 40 },
      { label: 'Cool down', title: 'Forward fold', instruction: 'Stand with knees softly bent and fold forward as far as comfortable. Relax your neck and arms.', seconds: 30 }
    ]
  },
  'morning-yoga': {
    id: 'morning-yoga',
    name: 'Morning Yoga Flow',
    subtitle: 'Balance, Strength & Calm',
    description: 'A gentle Hatha-style flow to wake the body, improve balance and start the day with a calm mind. Move with your breath and avoid forcing poses.',
    color: '#8b5cf6',
    accentGradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    dailyNote: 'Practise on a mat, barefoot if possible. If you have pain, dizziness or an injury, skip the pose and seek professional advice.',
    steps: [
      { label: 'Centre', title: 'Easy seated breath', instruction: 'Sit comfortably, lengthen your spine and take slow breaths. Relax your shoulders and jaw.', seconds: 45 },
      { label: 'Warm up', title: 'Cat-cow', instruction: 'On hands and knees, gently arch and round your spine with your breath. Move slowly.', seconds: 45 },
      { label: 'Warm up', title: 'Downward dog', instruction: 'Press hands and feet into the mat, lift your hips and lengthen your legs. Bend knees if needed.', seconds: 45 },
      { label: 'Flow', title: 'Low lunge', instruction: 'Step one foot forward, lower the back knee and lift your chest. Repeat on the other side.', seconds: 60 },
      { label: 'Standing', title: 'Warrior II', instruction: 'Step feet wide, turn one foot out and extend arms. Bend the front knee and gaze over the front hand. Change sides.', seconds: 60 },
      { label: 'Balance', title: 'Tree pose', instruction: 'Shift weight to one leg, place the other foot on your inner thigh or calf. Use a wall for support. Change sides.', seconds: 45 },
      { label: 'Rest', title: 'Child’s pose', instruction: 'Sit your hips back on your heels, extend your arms and rest your forehead. Breathe slowly.', seconds: 40 },
      { label: 'Finish', title: 'Standing balance', instruction: 'Stand tall, feet together, palms at your heart. Notice steady breathing and a calm posture.', seconds: 30 }
    ]
  }
};
