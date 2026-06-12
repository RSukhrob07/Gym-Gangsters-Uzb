import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getWorkoutFeed, getWeightLogs } from '../lib/db';
import { Workout, WeightLog } from '../types';
import { Flame, Dumbbell, Clock, Star, TrendingUp, Calendar, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import WorkoutCard from '../components/WorkoutCard';

const MOOD_EMOJI: Record<string, string> = {
  Excellent: '🔥',
  Good: '💪',
  Normal: '😐',
  Tired: '😴',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [feed, setFeed] = useState<Workout[]>([]);
  const [weights, setWeights] = useState<WeightLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [feedData, weightData] = await Promise.all([
          getWorkoutFeed(10),
          user ? getWeightLogs(user.uid) : Promise.resolve([]),
        ]);
        setFeed(feedData);
        setWeights(weightData);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (!user) return null;

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const isScheduledToday = user.scheduledDays?.includes(today);
  const weightChange =
    weights.length >= 2
      ? (weights[weights.length - 1].weight - weights[weights.length - 2].weight).toFixed(1)
      : null;

  const stats = [
    { icon: Flame, label: 'Current Streak', value: `${user.streakCurrent} days`, color: '#ff4d00', glow: 'rgba(255,77,0,0.3)' },
    { icon: Dumbbell, label: 'Total Workouts', value: user.totalGymDays.toString(), color: '#7c3aed', glow: 'rgba(124,58,237,0.3)' },
    { icon: Clock, label: 'Total Hours', value: `${Math.round(user.totalWorkoutHours)}h`, color: '#0ea5e9', glow: 'rgba(14,165,233,0.3)' },
    { icon: Star, label: 'Points', value: user.points.toLocaleString(), color: '#f59e0b', glow: 'rgba(245,158,11,0.3)' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">
            Hey, <span className="text-[#ff4d00]">{user.name.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-[#666] mt-1">
            {isScheduledToday ? "💪 It's your training day. Don't skip." : "Rest day. Recovery is gains too."}
          </p>
        </div>
        <Link
          to="/log"
          className="hidden sm:flex items-center gap-2 bg-[#ff4d00] hover:bg-[#e64400] text-white font-bold px-5 py-3 rounded-xl transition-colors shadow-[0_4px_20px_rgba(255,77,0,0.3)]"
        >
          <Zap size={16} />
          Log Workout
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color, glow }) => (
          <div
            key={label}
            className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5 relative overflow-hidden"
          >
            <div
              className="absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-10"
              style={{ background: color }}
            />
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `${color}20`, boxShadow: `0 0 20px ${glow}` }}
            >
              <Icon size={20} style={{ color }} />
            </div>
            <div className="text-2xl font-black text-white">{value}</div>
            <div className="text-[#555] text-xs mt-1 uppercase tracking-wider">{label}</div>
          </div>
        ))}
      </div>

      {/* Body stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#666] text-sm">Current Weight</span>
            <TrendingUp size={16} className={weightChange && parseFloat(weightChange) < 0 ? 'text-green-400' : 'text-[#666]'} />
          </div>
          <div className="text-3xl font-black text-white">{user.weight}<span className="text-[#444] text-lg font-normal"> kg</span></div>
          {weightChange && (
            <div className={`text-xs mt-1 ${parseFloat(weightChange) < 0 ? 'text-green-400' : parseFloat(weightChange) > 0 ? 'text-red-400' : 'text-[#555]'}`}>
              {parseFloat(weightChange) > 0 ? '+' : ''}{weightChange} kg from last log
            </div>
          )}
        </div>

        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
          <div className="text-[#666] text-sm mb-2">Height</div>
          <div className="text-3xl font-black text-white">{user.height}<span className="text-[#444] text-lg font-normal"> cm</span></div>
          <div className="text-[#555] text-xs mt-1">BMI: {(user.weight / Math.pow(user.height / 100, 2)).toFixed(1)}</div>
        </div>

        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={14} className="text-[#666]" />
            <span className="text-[#666] text-sm">Schedule</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => {
              const full = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i];
              const active = user.scheduledDays?.includes(full);
              return (
                <span
                  key={d}
                  className={`text-xs px-2 py-1 rounded-md font-medium ${active ? 'bg-[#ff4d00] text-white' : 'bg-[#1a1a2e] text-[#444]'}`}
                >
                  {d}
                </span>
              );
            })}
          </div>
          {user.scheduledDays?.length === 0 && (
            <Link to="/profile" className="text-[#ff4d00] text-xs hover:underline mt-2 block">
              Set your schedule →
            </Link>
          )}
        </div>
      </div>

      {/* Best streak */}
      {user.streakLongest > 0 && (
        <div className="bg-gradient-to-r from-[#ff4d00]/10 to-transparent border border-[#ff4d00]/20 rounded-2xl p-5 flex items-center gap-4">
          <div className="text-4xl">🏆</div>
          <div>
            <div className="text-white font-bold">Best Streak: {user.streakLongest} days</div>
            <div className="text-[#666] text-sm">Keep pushing to beat your record</div>
          </div>
        </div>
      )}

      {/* Activity feed */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-xl">Activity Feed</h2>
          <span className="text-[#555] text-sm">Community workouts</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1a1a2e]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#1a1a2e] rounded w-1/3" />
                    <div className="h-3 bg-[#1a1a2e] rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : feed.length === 0 ? (
          <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-10 text-center">
            <div className="text-4xl mb-3">🏋️</div>
            <div className="text-white font-medium mb-1">No workouts yet</div>
            <div className="text-[#555] text-sm mb-4">Be the first to log a workout!</div>
            <Link to="/log" className="text-[#ff4d00] hover:underline text-sm font-medium">
              Log your first workout →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {feed.map(w => <WorkoutCard key={w.id} workout={w} />)}
          </div>
        )}
      </div>
    </div>
  );
}
