import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  getWeightLogs, addWeightLog, getUserWorkouts, deleteWorkout,
  updateUserProfile
} from '../lib/db';
import { WeightLog, Workout, DAYS_OF_WEEK } from '../types';
import WorkoutCard from '../components/WorkoutCard';
import { Save, Plus, Trash2 } from 'lucide-react';

type Tab = 'stats' | 'history' | 'settings';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<Tab>('stats');
  const [weights, setWeights] = useState<WeightLog[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [newWeight, setNewWeight] = useState('');
  const [loading, setLoading] = useState(false);

  // Settings state
  const [name, setName] = useState(user?.name || '');
  const [height, setHeight] = useState(String(user?.height || ''));
  const [scheduledDays, setScheduledDays] = useState<string[]>(user?.scheduledDays || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setHeight(String(user.height));
    setScheduledDays(user.scheduledDays || []);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [w, wk] = await Promise.all([
        getWeightLogs(user.uid),
        getUserWorkouts(user.uid, 30),
      ]);
      setWeights(w);
      setWorkouts(wk);
    })();
  }, [user]);

  const handleAddWeight = async () => {
    if (!user) return;
    const w = parseFloat(newWeight);
    if (!w || w <= 0 || w >= 1000) return;
    setLoading(true);
    await addWeightLog(user.uid, w);
    const updated = await getWeightLogs(user.uid);
    setWeights(updated);
    setNewWeight('');
    await refreshUser();
    setLoading(false);
  };

  const handleDeleteWorkout = async (id: string) => {
    await deleteWorkout(id);
    setWorkouts(prev => prev.filter(w => w.id !== id));
  };

  const handleSaveSettings = async () => {
    if (!user) return;
    setSaving(true);
    await updateUserProfile(user.uid, {
      name,
      height: parseFloat(height) || user.height,
      scheduledDays,
    });
    await refreshUser();
    setSaving(false);
  };

  const toggleDay = (day: string) => {
    setScheduledDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  if (!user) return null;

  // Weight chart mini visualization
  const maxW = Math.max(...weights.map(w => w.weight), 1);
  const minW = Math.min(...weights.map(w => w.weight), maxW);
  const range = maxW - minW || 1;

  const TABS: { key: Tab; label: string }[] = [
    { key: 'stats', label: 'Weight' },
    { key: 'history', label: 'History' },
    { key: 'settings', label: 'Settings' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile header */}
      <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6 flex items-center gap-5">
        <img
          src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`}
          alt={user.name}
          className="w-20 h-20 rounded-full object-cover bg-[#1a1a2e]"
        />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-black text-white">{user.name}</h1>
          <p className="text-[#555] text-sm">{user.email}</p>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-[#ff4d00] font-bold">{user.points.toLocaleString()} pts</span>
            <span className="text-[#555] text-sm">·</span>
            <span className="text-[#888] text-sm">{user.totalGymDays} workouts</span>
            <span className="text-[#555] text-sm">·</span>
            <span className="text-[#888] text-sm">🔥 {user.streakCurrent} streak</span>
          </div>
        </div>
        {user.role === 'admin' && (
          <span className="bg-purple-500/20 text-purple-400 text-xs font-bold px-3 py-1 rounded-full border border-purple-500/30">
            ADMIN
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === t.key
                ? 'bg-[#ff4d00] text-white shadow-[0_4px_12px_rgba(255,77,0,0.3)]'
                : 'bg-[#111118] text-[#666] hover:text-white border border-[#1a1a2e]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Weight tracking */}
      {tab === 'stats' && (
        <div className="space-y-4">
          {/* Add weight */}
          <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
            <h2 className="text-white font-semibold mb-4">Log Weight</h2>
            <div className="flex gap-3">
              <input
                type="number"
                min="20"
                max="999"
                step="0.1"
                value={newWeight}
                onChange={e => setNewWeight(e.target.value)}
                placeholder={`Current: ${user.weight} kg`}
                className="flex-1 bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none placeholder-[#444] focus:ring-1 focus:ring-[#ff4d00]"
                onKeyDown={e => e.key === 'Enter' && handleAddWeight()}
              />
              <button
                onClick={handleAddWeight}
                disabled={loading || !newWeight}
                className="bg-[#ff4d00] hover:bg-[#e64400] disabled:bg-[#333] text-white font-bold px-5 py-3 rounded-xl transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                Log
              </button>
            </div>
          </div>

          {/* Weight chart */}
          {weights.length > 1 && (
            <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">Weight History</h2>
              <div className="h-32 flex items-end gap-1">
                {weights.slice(-20).map((w, i) => {
                  const h = range === 0 ? 50 : Math.max(8, ((w.weight - minW) / range) * 100);
                  const isLast = i === Math.min(weights.length, 20) - 1;
                  return (
                    <div
                      key={w.id}
                      className="flex-1 rounded-t transition-all group relative"
                      style={{
                        height: `${h}%`,
                        background: isLast ? '#ff4d00' : '#1a1a2e',
                      }}
                      title={`${w.weight} kg`}
                    >
                      {isLast && (
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-[#ff4d00] font-bold whitespace-nowrap">
                          {w.weight}kg
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[#444] text-xs mt-2">
                <span>{new Date(weights[Math.max(0, weights.length - 20)].date).toLocaleDateString()}</span>
                <span>Today</span>
              </div>
            </div>
          )}

          {/* Weight log list */}
          {weights.length > 0 && (
            <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl divide-y divide-[#1a1a2e]">
              {weights.slice().reverse().slice(0, 10).map(w => (
                <div key={w.id} className="flex items-center justify-between px-5 py-3">
                  <span className="text-[#888] text-sm">{new Date(w.date).toLocaleDateString()}</span>
                  <span className="text-white font-semibold">{w.weight} kg</span>
                </div>
              ))}
            </div>
          )}

          {weights.length === 0 && (
            <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-8 text-center">
              <div className="text-4xl mb-3">⚖️</div>
              <div className="text-white font-medium">No weight logs yet</div>
              <div className="text-[#555] text-sm mt-1">Log your weight above to start tracking</div>
            </div>
          )}
        </div>
      )}

      {/* Workout history */}
      {tab === 'history' && (
        <div className="space-y-3">
          {workouts.length === 0 ? (
            <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-8 text-center">
              <div className="text-4xl mb-3">🏋️</div>
              <div className="text-white font-medium">No workouts yet</div>
            </div>
          ) : (
            workouts.map(w => (
              <WorkoutCard
                key={w.id}
                workout={w}
                isOwn
                onDelete={() => handleDeleteWorkout(w.id)}
              />
            ))
          )}
        </div>
      )}

      {/* Settings */}
      {tab === 'settings' && (
        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6 space-y-5">
          <h2 className="text-white font-semibold text-lg">Edit Profile</h2>

          <div>
            <label className="text-[#666] text-sm block mb-2">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={100}
              className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#ff4d00]"
            />
          </div>

          <div>
            <label className="text-[#666] text-sm block mb-2">Height (cm)</label>
            <input
              type="number"
              value={height}
              onChange={e => setHeight(e.target.value)}
              min="100"
              max="250"
              className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#ff4d00]"
            />
          </div>

          <div>
            <label className="text-[#666] text-sm block mb-3">Workout Schedule</label>
            <div className="grid grid-cols-4 gap-2">
              {DAYS_OF_WEEK.map(day => (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    scheduledDays.includes(day)
                      ? 'bg-[#ff4d00] text-white'
                      : 'bg-[#1a1a2e] text-[#666] hover:text-white'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            disabled={saving}
            className="w-full bg-[#ff4d00] hover:bg-[#e64400] disabled:bg-[#333] text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
}
