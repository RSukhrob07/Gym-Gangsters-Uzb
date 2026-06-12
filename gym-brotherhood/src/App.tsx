import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LogWorkoutPage from './pages/LogWorkoutPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ChallengesPage from './pages/ChallengesPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import AdminPage from './pages/AdminPage';
import { getNotifications } from './lib/db';
import { Menu, X } from 'lucide-react';

function AppLayout() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!user) return;
    getNotifications(user.uid).then(notifs => {
      setUnreadCount(notifs.filter(n => !n.read).length);
    });
  }, [user, location.pathname]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:relative lg:flex flex-col w-64 h-screen z-30 transition-transform duration-300 ${
          sidebarOpen ? 'flex translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Sidebar unreadCount={unreadCount} onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-[#1a1a2e] bg-[#0d0d14]">
          <button onClick={() => setSidebarOpen(true)} className="text-[#888] hover:text-white">
            <Menu size={22} />
          </button>
          <span className="text-white font-black text-lg">GYM BRO</span>
          {unreadCount > 0 && (
            <span className="ml-auto bg-[#ff4d00] text-white text-xs font-bold rounded-full px-2 py-0.5">
              {unreadCount}
            </span>
          )}
        </div>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/log" element={<LogWorkoutPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[#ff4d00] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <div className="text-[#555] text-sm">Loading...</div>
        </div>
      </div>
    );
  }

  return user ? <AppLayout /> : <LoginPage />;
}
