import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { logWorkout, addNotification } from '../lib/db';
import { MUSCLE_GROUPS } from '../types';
import { Dumbbell, Clock, Zap, Check, ChevronDown } from 'lucide-react';

const MOODS = ['Excellent', 'Good', 'Normal', 'Tired'] as const;
const MOOD_EMOJI: Record<string, string> = {
  Excellent: '🔥', Good: '💪', Normal: '😐', Tired: '😴',
};

export default function LogWorkoutPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);
  const [duration, setDuration] = useState('');
  const [pr, setPr] = useState('');
  const [mood, setMood] = useState<typeof MOODS[number]>('Good');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleMuscle = (m: string) => {
    setSelectedMuscles(prev =>
      prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]
    );
  };

  const handleSubmit = async () => {
    if (!user) return;
    if (selectedMuscles.length === 0) { setError('Select at least one muscle group'); return; }
    const dur = parseInt(duration);
    if (!dur || dur <= 0) { setError('Enter a valid duration'); return; }
    const prVal = parseFloat(pr) || 0;

    setLoading(true);
    setError('');
    try {
      await logWorkout(user.uid, user.name, user.avatar, {
        date: new Date().toISOString(),
        muscleGroups: selectedMuscles,
        duration: dur,
        personalRecord: prVal,
        mood,
        notes: notes.trim(),
      });

      // Milestone notifications
      const newTotal = (user.totalGymDays || 0) + 1;
      if ([10, 25, 50, 100, 200].includes(newTotal)) {
        await addNotification(user.uid, '🏆 Milestone!', `You've logged ${newTotal} workouts!`, 'milestone');
      }

      await refreshUser();
      navigate('/dashboard');
    } catch (e) {
      console.error(e);
      setError('Failed to log workout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-black text-white">Log Workout</h1>
        <p className="text-[#666] mt-1">Record your session and earn points</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Muscle groups */}
      <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Dumbbell size={18} className="text-[#ff4d00]" />
          Muscle Groups Trained
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {MUSCLE_GROUPS.map(m => (
            <button
              key={m}
              onClick={() => toggleMuscle(m)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 text-left ${
                selectedMuscles.includes(m)
                  ? 'bg-[#ff4d00] text-white shadow-[0_4px_12px_rgba(255,77,0,0.3)]'
                  : 'bg-[#1a1a2e] text-[#888] hover:text-white hover:bg-[#242438]'
              }`}
            >
              <span className={`w-4 h-4 rounded flex items-center justify-center border flex-shrink-0 ${selectedMuscles.includes(m) ? 'bg-white/20 border-white/40' : 'border-[#333]'}`}>
                {selectedMuscles.includes(m) && <Check size={10} />}
              </span>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Duration & PR */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
          <label className="text-[#666] text-sm flex items-center gap-2 mb-3">
            <Clock size={14} className="text-[#ff4d00]" />
            Duration (min)
          </label>
          <input
            type="number"
            min="1"
            max="600"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            placeholder="60"
            className="w-full bg-transparent text-white text-2xl font-bold outline-none placeholder-[#333]"
          />
        </div>

        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
          <label className="text-[#666] text-sm flex items-center gap-2 mb-3">
            <Zap size={14} className="text-[#f59e0b]" />
            PR (kg, optional)
          </label>
          <input
            type="number"
            min="0"
            value={pr}
            onChange={e => setPr(e.target.value)}
            placeholder="0"
            className="w-full bg-transparent text-white text-2xl font-bold outline-none placeholder-[#333]"
          />
        </div>
      </div>

      {/* Mood */}
      <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">How did you feel?</h2>
        <div className="grid grid-cols-4 gap-3">
          {MOODS.map(m => (
            <button
              key={m}
              onClick={() => setMood(m)}
              className={`flex flex-col items-center gap-2 py-4 rounded-xl text-xs font-medium transition-all ${
                mood === m
                  ? 'bg-[#ff4d00] text-white shadow-[0_4px_12px_rgba(255,77,0,0.3)]'
                  : 'bg-[#1a1a2e] text-[#666] hover:text-white'
              }`}
            >
              <span className="text-2xl">{MOOD_EMOJI[m]}</span>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-3">Notes (optional)</h2>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="How was the session? Any PRs to celebrate?"
          rows={3}
          maxLength={500}
          className="w-full bg-transparent text-white text-sm outline-none resize-none placeholder-[#333] leading-relaxed"
        />
        <div className="text-right text-[#333] text-xs mt-2">{notes.length}/500</div>
      </div>

      {/* Points preview */}
      {duration && (
        <div className="bg-[#ff4d00]/10 border border-[#ff4d00]/20 rounded-xl p-4 flex items-center justify-between">
          <span className="text-[#ccc] text-sm">Points you'll earn</span>
          <span className="text-[#ff4d00] font-black text-xl">
            +{Math.floor(parseInt(duration || '0') * 1.5) + (parseFloat(pr || '0') > 0 ? 20 : 0) + (mood === 'Excellent' ? 10 : mood === 'Good' ? 5 : 0)}
          </span>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={loading || selectedMuscles.length === 0 || !duration}
        className="w-full bg-[#ff4d00] hover:bg-[#e64400] disabled:bg-[#333] disabled:text-[#555] text-white font-black text-lg py-4 rounded-xl transition-colors shadow-[0_4px_20px_rgba(255,77,0,0.3)] disabled:shadow-none"
      >
        {loading ? 'Logging...' : '✅ Log Workout'}
      </button>
    </div>
  );
}
