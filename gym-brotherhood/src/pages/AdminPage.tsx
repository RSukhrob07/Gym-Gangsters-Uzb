import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getChallenges, createChallenge } from '../lib/db';
import { Challenge } from '../types';
import { Shield, Plus, Calendar } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function AdminPage() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetType, setTargetType] = useState<Challenge['targetType']>('days');
  const [targetValue, setTargetValue] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getChallenges().then(data => {
      setChallenges(data);
      setLoading(false);
    });
  }, []);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  const handleCreate = async () => {
    if (!title || !targetValue || !endDate) {
      setError('Fill in all required fields');
      return;
    }
    setCreating(true);
    setError('');
    try {
      await createChallenge({
        title,
        description,
        targetType,
        targetValue: parseFloat(targetValue),
        startDate: new Date().toISOString(),
        endDate: new Date(endDate).toISOString(),
        active: true,
        creatorId: user.uid,
      });
      setSuccess('Challenge created!');
      setTitle(''); setDescription(''); setTargetValue(''); setEndDate('');
      const updated = await getChallenges();
      setChallenges(updated);
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError('Failed to create challenge');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <Shield className="text-purple-400" size={28} />
          Admin Panel
        </h1>
        <p className="text-[#666] mt-1">Manage challenges and the brotherhood</p>
      </div>

      {/* Create challenge */}
      <div className="bg-[#111118] border border-purple-500/20 rounded-2xl p-6">
        <h2 className="text-white font-bold text-lg mb-5 flex items-center gap-2">
          <Plus size={18} className="text-purple-400" />
          Create Challenge
        </h2>

        {error && <div className="mb-4 text-red-400 text-sm bg-red-500/10 rounded-xl p-3">{error}</div>}
        {success && <div className="mb-4 text-green-400 text-sm bg-green-500/10 rounded-xl p-3">{success}</div>}

        <div className="space-y-4">
          <div>
            <label className="text-[#666] text-sm block mb-1.5">Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={100}
              placeholder="30-Day Consistency Challenge"
              className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-purple-500 placeholder-[#444]"
            />
          </div>

          <div>
            <label className="text-[#666] text-sm block mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={1000}
              placeholder="Describe the challenge..."
              rows={2}
              className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none resize-none focus:ring-1 focus:ring-purple-500 placeholder-[#444]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[#666] text-sm block mb-1.5">Target Type *</label>
              <select
                value={targetType}
                onChange={e => setTargetType(e.target.value as Challenge['targetType'])}
                className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="days">Gym Days</option>
                <option value="hours">Workout Hours</option>
                <option value="streak">Streak Days</option>
                <option value="pr">Personal Record (kg)</option>
              </select>
            </div>

            <div>
              <label className="text-[#666] text-sm block mb-1.5">Target Value *</label>
              <input
                type="number"
                value={targetValue}
                onChange={e => setTargetValue(e.target.value)}
                placeholder="30"
                min="1"
                className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-purple-500 placeholder-[#444]"
              />
            </div>
          </div>

          <div>
            <label className="text-[#666] text-sm block mb-1.5">End Date *</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full bg-[#1a1a2e] text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>

          <button
            onClick={handleCreate}
            disabled={creating}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-[#333] text-white font-bold py-3 rounded-xl transition-colors"
          >
            {creating ? 'Creating...' : '+ Create Challenge'}
          </button>
        </div>
      </div>

      {/* Existing challenges */}
      <div>
        <h2 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
          <Calendar size={16} className="text-[#666]" />
          All Challenges ({challenges.length})
        </h2>
        <div className="space-y-2">
          {challenges.map(c => (
            <div key={c.id} className="bg-[#111118] border border-[#1a1a2e] rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-white font-medium text-sm">{c.title}</div>
                <div className="text-[#555] text-xs mt-0.5">
                  Target: {c.targetValue} {c.targetType} · Ends {new Date(c.endDate).toLocaleDateString()}
                </div>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${c.active ? 'bg-green-500/20 text-green-400' : 'bg-[#1a1a2e] text-[#555]'}`}>
                {c.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          ))}
          {challenges.length === 0 && !loading && (
            <div className="text-[#555] text-sm text-center py-6">No challenges yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
