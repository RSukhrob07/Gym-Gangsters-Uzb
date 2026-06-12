import { useEffect, useState } from 'react';
import { getChallenges } from '../lib/db';
import { Challenge } from '../types';
import { useAuth } from '../hooks/useAuth';
import { Users, Target, Calendar, CheckCircle, XCircle } from 'lucide-react';

const TARGET_LABEL: Record<string, string> = {
  days: 'gym days',
  hours: 'workout hours',
  streak: 'day streak',
  pr: 'kg PR',
};

function daysLeft(endDate: string) {
  const end = new Date(endDate);
  const now = new Date();
  const diff = Math.ceil((end.getTime() - now.getTime()) / 86400000);
  return diff;
}

function progress(user: { totalGymDays: number; totalWorkoutHours: number; streakCurrent: number; weight: number } | null, challenge: Challenge) {
  if (!user) return 0;
  let current = 0;
  if (challenge.targetType === 'days') current = user.totalGymDays;
  else if (challenge.targetType === 'hours') current = Math.round(user.totalWorkoutHours);
  else if (challenge.targetType === 'streak') current = user.streakCurrent;
  return Math.min(100, Math.round((current / challenge.targetValue) * 100));
}

export default function ChallengesPage() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getChallenges().then(data => {
      setChallenges(data);
      setLoading(false);
    });
  }, []);

  const active = challenges.filter(c => c.active && daysLeft(c.endDate) > 0);
  const past = challenges.filter(c => !c.active || daysLeft(c.endDate) <= 0);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <Users className="text-[#7c3aed]" size={28} />
          Challenges
        </h1>
        <p className="text-[#666] mt-1">Compete with the brotherhood</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2].map(i => (
            <div key={i} className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-6 animate-pulse">
              <div className="h-5 bg-[#1a1a2e] rounded w-1/2 mb-3" />
              <div className="h-3 bg-[#1a1a2e] rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Active challenges */}
          <div>
            <h2 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Active Challenges
            </h2>

            {active.length === 0 ? (
              <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-8 text-center">
                <div className="text-4xl mb-3">🏁</div>
                <div className="text-white font-medium">No active challenges</div>
                <div className="text-[#555] text-sm mt-1">Check back soon — admin will create new ones</div>
              </div>
            ) : (
              <div className="space-y-4">
                {active.map(c => {
                  const pct = progress(user, c);
                  const days = daysLeft(c.endDate);
                  return (
                    <div key={c.id} className="bg-[#111118] border border-[#1a1a2e] hover:border-[#7c3aed]/30 rounded-2xl p-6 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-white font-bold text-lg">{c.title}</h3>
                          <p className="text-[#666] text-sm mt-0.5">{c.description}</p>
                        </div>
                        <div className="flex-shrink-0 ml-4 text-center">
                          <div className={`text-sm font-bold ${days <= 3 ? 'text-red-400' : 'text-[#7c3aed]'}`}>
                            {days}d
                          </div>
                          <div className="text-[#444] text-xs">left</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-[#888] flex items-center gap-1.5">
                          <Target size={13} className="text-[#7c3aed]" />
                          {c.targetValue} {TARGET_LABEL[c.targetType]}
                        </span>
                        <span className="text-[#7c3aed] font-semibold">{pct}%</span>
                      </div>

                      <div className="h-2 bg-[#1a1a2e] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#7c3aed] to-[#ff4d00] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <Calendar size={12} className="text-[#444]" />
                        <span className="text-[#444] text-xs">
                          Ends {new Date(c.endDate).toLocaleDateString()}
                        </span>
                        {pct === 100 && (
                          <span className="ml-auto text-green-400 text-xs font-semibold flex items-center gap-1">
                            <CheckCircle size={12} /> Completed!
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Past challenges */}
          {past.length > 0 && (
            <div>
              <h2 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
                <XCircle size={16} className="text-[#444]" />
                Past Challenges
              </h2>
              <div className="space-y-3 opacity-60">
                {past.map(c => (
                  <div key={c.id} className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-[#888] font-semibold">{c.title}</h3>
                        <p className="text-[#555] text-xs mt-0.5">{c.targetValue} {TARGET_LABEL[c.targetType]}</p>
                      </div>
                      <span className="text-[#444] text-xs">Ended</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
