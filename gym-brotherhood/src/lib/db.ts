import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, orderBy, limit, getDocs, getDoc,
  where, serverTimestamp, Timestamp, writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { Workout, WeightLog, Challenge, Notification, User } from '../types';

// ---- Points calculation ----
export function calcPoints(duration: number, pr: number, mood: string): number {
  let pts = Math.floor(duration * 1.5);
  if (pr > 0) pts += 20;
  if (mood === 'Excellent') pts += 10;
  else if (mood === 'Good') pts += 5;
  return pts;
}

// ---- Workouts ----
export async function logWorkout(
  userId: string,
  userName: string,
  userAvatar: string,
  data: Omit<Workout, 'id' | 'userId' | 'userName' | 'userAvatar' | 'pointsEarned'>
): Promise<string> {
  const points = calcPoints(data.duration, data.personalRecord, data.mood);
  const workout = {
    userId,
    userName,
    userAvatar,
    ...data,
    pointsEarned: points,
    date: serverTimestamp(),
  };
  const ref = await addDoc(collection(db, 'workouts'), workout);

  // Update user stats
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const u = userSnap.data() as User;
    const newTotalDays = (u.totalGymDays || 0) + 1;
    const newHours = (u.totalWorkoutHours || 0) + data.duration / 60;
    const newPoints = (u.points || 0) + points;

    // Streak logic
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastDate = u.lastWorkoutDate ? new Date(u.lastWorkoutDate) : null;
    let streak = u.streakCurrent || 0;
    if (lastDate) {
      lastDate.setHours(0, 0, 0, 0);
      const diff = (today.getTime() - lastDate.getTime()) / 86400000;
      if (diff === 1) streak += 1;
      else if (diff > 1) streak = 1;
    } else {
      streak = 1;
    }
    const longestStreak = Math.max(u.streakLongest || 0, streak);

    await updateDoc(userRef, {
      totalGymDays: newTotalDays,
      totalWorkoutHours: newHours,
      points: newPoints,
      streakCurrent: streak,
      streakLongest: longestStreak,
      lastWorkoutDate: new Date().toISOString(),
      weight: data.personalRecord > 0 ? u.weight : u.weight, // keep weight unchanged here
    });
  }

  return ref.id;
}

export async function getWorkoutFeed(limitCount = 20): Promise<Workout[]> {
  const q = query(collection(db, 'workouts'), orderBy('date', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    date: d.data().date instanceof Timestamp ? d.data().date.toDate().toISOString() : d.data().date,
  })) as Workout[];
}

export async function getUserWorkouts(userId: string, limitCount = 50): Promise<Workout[]> {
  const q = query(
    collection(db, 'workouts'),
    where('userId', '==', userId),
    orderBy('date', 'desc'),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    date: d.data().date instanceof Timestamp ? d.data().date.toDate().toISOString() : d.data().date,
  })) as Workout[];
}

export async function deleteWorkout(workoutId: string): Promise<void> {
  await deleteDoc(doc(db, 'workouts', workoutId));
}

// ---- Weight Logs ----
export async function addWeightLog(userId: string, weight: number): Promise<void> {
  const ref = collection(db, 'users', userId, 'weightLogs');
  await addDoc(ref, { weight, date: serverTimestamp() });
  await updateDoc(doc(db, 'users', userId), {
    weight,
    lastWeightUpdate: new Date().toISOString(),
  });
}

export async function getWeightLogs(userId: string): Promise<WeightLog[]> {
  const q = query(
    collection(db, 'users', userId, 'weightLogs'),
    orderBy('date', 'asc'),
    limit(60)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    weight: d.data().weight,
    date: d.data().date instanceof Timestamp ? d.data().date.toDate().toISOString() : d.data().date,
  }));
}

// ---- Leaderboard ----
export async function getLeaderboard(limitCount = 20): Promise<User[]> {
  const q = query(collection(db, 'users'), orderBy('points', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ uid: d.id, ...d.data() })) as User[];
}

// ---- Challenges ----
export async function getChallenges(): Promise<Challenge[]> {
  const q = query(collection(db, 'challenges'), orderBy('startDate', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    startDate: d.data().startDate instanceof Timestamp ? d.data().startDate.toDate().toISOString() : d.data().startDate,
    endDate: d.data().endDate instanceof Timestamp ? d.data().endDate.toDate().toISOString() : d.data().endDate,
  })) as Challenge[];
}

export async function createChallenge(data: Omit<Challenge, 'id'>): Promise<void> {
  await addDoc(collection(db, 'challenges'), { ...data, startDate: serverTimestamp() });
}

// ---- Notifications ----
export async function getNotifications(userId: string): Promise<Notification[]> {
  const q = query(
    collection(db, 'users', userId, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(30)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt instanceof Timestamp ? d.data().createdAt.toDate().toISOString() : d.data().createdAt,
  })) as Notification[];
}

export async function markNotificationRead(userId: string, notifId: string): Promise<void> {
  const ref = doc(db, 'users', userId, 'notifications', notifId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { read: true });
  }
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const q = query(
    collection(db, 'users', userId, 'notifications'),
    where('read', '==', false)
  );
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach(d => batch.update(d.ref, { read: true }));
  await batch.commit();
}

export async function addNotification(
  userId: string,
  title: string,
  message: string,
  type: 'system' | 'reminder' | 'milestone' | 'social'
): Promise<void> {
  await addDoc(collection(db, 'users', userId, 'notifications'), {
    title,
    message,
    type,
    createdAt: serverTimestamp(),
    read: false,
  });
}

// ---- User profile update ----
export async function updateUserProfile(userId: string, data: Partial<User>): Promise<void> {
  const allowed = ['name', 'height', 'weight', 'scheduledDays', 'avatar'];
  const clean: Record<string, unknown> = {};
  allowed.forEach(k => { if (k in data) clean[k] = (data as Record<string, unknown>)[k]; });
  await updateDoc(doc(db, 'users', userId), clean);
}
