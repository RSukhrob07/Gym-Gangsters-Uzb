import { useEffect, useState } from 'react';
import { getLeaderboard } from '../lib/db';
import { User } from '../types';
import { useAuth } from '../hooks/useAuth';
import { Trophy, Flame, Dumbbell, Clock } from 'lucide-react';

const RANK_STYLES = [
  { bg: 'bg-[#f59e0b]', text: 'text-black', label: '🥇' },
  { bg: 'bg-[#94a3b8]', text: 'text-black', label: '🥈' },
  { bg: 'bg-[#cd7f32]', text: 'text-black', label: '🥉' },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard(20).then(data => {
      setLeaders(data);
      setLoading(false);
    });
  }, []);

  const myRank = leaders.findIndex(l => l.uid === user?.uid) + 1;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <Trophy className="text-[#f59e0b]" size={28} />
          Leaderboard
        </h1>
        <p className="text-[#666] mt-1">Top athletes ranked by points</p>
      </div>

      {/* My rank callout */}
      {myRank > 0 && (
        <div className="bg-[#ff4d00]/10 border border-[#ff4d00]/20 rounded-xl p-4 flex items-center justify-between">
          <div className="text-[#ccc] text-sm">Your current rank</div>
          <div className="text-[#ff4d00] font-black text-2xl">#{myRank}</div>
        </div>
      )}

      {/* Top 3 podium */}
      {!loading && leaders.length >= 3 && (
        <div className="grid grid-cols-3 gap-3 mb-2">
          {[leaders[1], leaders[0], leaders[2]].map((u, i) => {
            const originalRank = i === 0 ? 2 : i === 1 ? 1 : 3;
            return (
              <div
                key={u.uid}
                className={`bg-[#111118] border border-[#1a1a2e] rounded-2xl p-4 text-center ${i === 1 ? 'ring-2 ring-[#f59e0b]/40' : ''}`}
              >
                <div className="text-2xl mb-2">{RANK_STYLES[originalRank - 1].label}</div>
                <img
                  src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.uid}`}
                  alt={u.name}
                  className="w-12 h-12 rounded-full mx-auto mb-2 object-cover bg-[#1a1a2e]"
                />
                <div className="text-white text-sm font-bold truncate">{u.name.split(' ')[0]}</div>
                <div className="text-[#f59e0b] font-black mt-1">{u.points.toLocaleString()}</div>
                <div className="text-[#444] text-xs">pts</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1a1a2e]" />
                <div className="flex-1 h-4 bg-[#1a1a2e] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {leaders.map((u, i) => {
            const isMe = u.uid === user?.uid;
            const rank = i + 1;
            return (
              <div
                key={u.uid}
                className={`bg-[#111118] border rounded-2xl p-4 flex items-center gap-4 transition-all ${
                  isMe ? 'border-[#ff4d00]/40 bg-[#ff4d00]/5' : 'border-[#1a1a2e]'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 ${
                  rank <= 3
                    ? RANK_STYLES[rank - 1].bg + ' ' + RANK_STYLES[rank - 1].text
                    : 'bg-[#1a1a2e] text-[#666]'
                }`}>
                  {rank <= 3 ? ['1','2','3'][rank-1] : rank}
                </div>

                <img
                  src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.uid}`}
                  alt={u.name}
                  className="w-10 h-10 rounded-full object-cover bg-[#1a1a2e] flex-shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-sm truncate">{u.name}</span>
                    {isMe && <span className="text-[#ff4d00] text-xs font-bold">(You)</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[#555] text-xs flex items-center gap-1">
                      <Flame size={10} className="text-[#ff4d00]" />
                      {u.streakCurrent}d streak
                    </span>
                    <span className="text-[#555] text-xs flex items-center gap-1">
                      <Dumbbell size={10} />
                      {u.totalGymDays} workouts
                    </span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-[#f59e0b] font-black">{u.points.toLocaleString()}</div>
                  <div className="text-[#444] text-xs">pts</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
