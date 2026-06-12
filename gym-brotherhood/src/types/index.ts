export interface User {
  uid: string;
  name: string;
  email: string;
  avatar: string;
  height: number;
  weight: number;
  scheduledDays: string[];
  streakCurrent: number;
  streakLongest: number;
  totalGymDays: number;
  totalWorkoutHours: number;
  points: number;
  role: 'user' | 'admin';
  createdAt: string;
  lastWorkoutDate?: string;
  lastWeightUpdate?: string;
}

export interface Workout {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  date: string;
  muscleGroups: string[];
  duration: number;
  personalRecord: number;
  mood: 'Excellent' | 'Good' | 'Normal' | 'Tired';
  notes?: string;
  pointsEarned: number;
}

export interface WeightLog {
  id: string;
  weight: number;
  date: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  targetType: 'days' | 'hours' | 'streak' | 'pr';
  targetValue: number;
  startDate: string;
  endDate: string;
  active: boolean;
  creatorId: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'system' | 'reminder' | 'milestone' | 'social';
  createdAt: string;
  read: boolean;
}

export const MUSCLE_GROUPS = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
  'Legs', 'Glutes', 'Core', 'Calves', 'Full Body'
];

export const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];
