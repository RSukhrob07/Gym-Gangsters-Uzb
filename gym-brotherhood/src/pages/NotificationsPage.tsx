import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../lib/db';
import { Notification } from '../types';
import { Bell, CheckCheck } from 'lucide-react';

const TYPE_ICON: Record<string, string> = {
  system: '⚙️',
  reminder: '⏰',
  milestone: '🏆',
  social: '👥',
};

function timeAgo(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifs = async () => {
    if (!user) return;
    const data = await getNotifications(user.uid);
    setNotifs(data);
    setLoading(false);
  };

  useEffect(() => { loadNotifs(); }, [user]);

  const handleMarkAll = async () => {
    if (!user) return;
    await markAllNotificationsRead(user.uid);
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleRead = async (id: string) => {
    if (!user) return;
    await markNotificationRead(user.uid, id);
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unread = notifs.filter(n => !n.read).length;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Bell className="text-[#ff4d00]" size={28} />
            Notifications
          </h1>
          {unread > 0 && (
            <p className="text-[#666] text-sm mt-1">{unread} unread</p>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={handleMarkAll}
            className="flex items-center gap-2 text-[#ff4d00] text-sm font-semibold hover:text-[#e64400] transition-colors"
          >
            <CheckCheck size={16} />
            Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-5 animate-pulse">
              <div className="h-4 bg-[#1a1a2e] rounded w-3/4 mb-2" />
              <div className="h-3 bg-[#1a1a2e] rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : notifs.length === 0 ? (
        <div className="bg-[#111118] border border-[#1a1a2e] rounded-2xl p-10 text-center">
          <div className="text-5xl mb-4">🔔</div>
          <div className="text-white font-medium text-lg">You're all caught up</div>
          <div className="text-[#555] text-sm mt-2">Notifications will appear here</div>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map(n => (
            <div
              key={n.id}
              onClick={() => !n.read && handleRead(n.id)}
              className={`bg-[#111118] border rounded-2xl p-5 cursor-pointer transition-all ${
                n.read
                  ? 'border-[#1a1a2e] opacity-60'
                  : 'border-[#ff4d00]/20 bg-[#ff4d00]/5 hover:bg-[#ff4d00]/8'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl flex-shrink-0">{TYPE_ICON[n.type] || '📢'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-semibold text-sm ${n.read ? 'text-[#888]' : 'text-white'}`}>
                      {n.title}
                    </h3>
                    <span className="text-[#444] text-xs flex-shrink-0">{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="text-[#666] text-sm mt-1 leading-relaxed">{n.message}</p>
                </div>
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-[#ff4d00] flex-shrink-0 mt-1" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
