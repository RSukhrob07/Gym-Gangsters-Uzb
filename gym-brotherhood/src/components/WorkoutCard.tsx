import { Workout } from '../types';
import { Clock, Zap, Star } from 'lucide-react';

const MOOD_EMOJI: Record<string, string> = {
  Excellent: '🔥',
  Good: '💪',
  Normal: '😐',
  Tired: '😴',
};

const MUSCLE_COLORS: Record<string, string> = {
  Chest: 'bg-red-500/20 text-red-400',
  Back: 'bg-blue-500/20 text-blue-400',
  Shoulders: 'bg-yellow-500/20 text-yellow-400',
  Biceps: 'bg-green-500/20 text-green-400',
  Triceps: 'bg-purple-500/20 text-purple-400',
  Legs: 'bg-orange-500/20 text-orange-400',
  Glutes: 'bg-pink-500/20 text-pink-400',
  Core: 'bg-cyan-500/20 text-cyan-400',
  Calves: 'bg-teal-500/20 text-teal-400',
  'Full Body': 'bg-[#ff4d00]/20 text-[#ff4d00]',
};

interface Props {
  workout: Workout;
  onDelete?: () => void;
  isOwn?: boolean;
}

function timeAgo(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function WorkoutCard({ workout, onDelete, isOwn }: Props) {
  return (
    <div className="bg-[#111118] border border-[#1a1a2e] hover:border-[#ff4d00]/30 rounded-2xl p-5 transition-all duration-200 group">
      <div className="flex items-start gap-4">
        <img
          src={workout.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${workout.userId}`}
          alt={workout.userName}
          className="w-11 h-11 rounded-full object-cover bg-[#1a1a2e] flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white font-semibold text-sm">{workout.userName}</span>
            <span className="text-[#555] text-xs">·</span>
            <span className="text-[#555] text-xs">{timeAgo(workout.date)}</span>
            <span className="ml-auto text-lg" title={workout.mood}>
              {MOOD_EMOJI[workout.mood] || ''}
            </span>
          </div>

          {/* Muscle groups */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {workout.muscleGroups.map(g => (
              <span
                key={g}
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${MUSCLE_COLORS[g] || 'bg-[#1a1a2e] text-[#888]'}`}
              >
                {g}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-[#666]">
              <Clock size={13} />
              <span>{workout.duration} min</span>
            </div>
            {workout.personalRecord > 0 && (
              <div className="flex items-center gap-1.5 text-[#f59e0b]">
                <Zap size={13} />
                <span>{workout.personalRecord} kg PR</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-[#ff4d00] ml-auto">
              <Star size={13} />
              <span className="font-semibold">+{workout.pointsEarned}</span>
            </div>
          </div>

          {workout.notes && (
            <p className="text-[#555] text-sm mt-2 italic leading-relaxed">"{workout.notes}"</p>
          )}
        </div>
      </div>

      {isOwn && onDelete && (
        <div className="mt-3 pt-3 border-t border-[#1a1a2e] flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onDelete}
            className="text-[#444] hover:text-red-400 text-xs transition-colors"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
