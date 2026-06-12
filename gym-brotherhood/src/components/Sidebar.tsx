import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Dumbbell, Trophy, Users,
  Bell, User, LogOut, Shield
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface NavProps {
  unreadCount: number;
  onClose?: () => void;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/log', icon: Dumbbell, label: 'Log Workout' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { to: '/challenges', icon: Users, label: 'Challenges' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar({ unreadCount, onClose }: NavProps) {
  const { user, signOut } = useAuth();

  return (
    <aside className="flex flex-col h-full bg-[#0d0d14] border-r border-[#1a1a2e]">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-[#1a1a2e]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#ff4d00] rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(255,77,0,0.3)]">
            <Dumbbell size={18} className="text-white" />
          </div>
          <div>
            <span className="text-white font-black text-lg tracking-tight">GYM BRO</span>
            <div className="text-[#ff4d00] text-[10px] font-semibold tracking-widest uppercase">Brotherhood</div>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#ff4d00] text-white shadow-[0_4px_20px_rgba(255,77,0,0.3)]'
                  : 'text-[#888] hover:text-white hover:bg-[#1a1a2e]'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
            {label === 'Profile' && unreadCount > 0 && (
              <span className="ml-auto bg-[#ff4d00] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </NavLink>
        ))}

        <NavLink
          to="/notifications"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
              isActive
                ? 'bg-[#ff4d00] text-white shadow-[0_4px_20px_rgba(255,77,0,0.3)]'
                : 'text-[#888] hover:text-white hover:bg-[#1a1a2e]'
            }`
          }
        >
          <Bell size={18} />
          <span>Notifications</span>
          {unreadCount > 0 && (
            <span className="ml-auto bg-[#ff4d00] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </NavLink>

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-400 hover:text-purple-300 hover:bg-[#1a1a2e]'
              }`
            }
          >
            <Shield size={18} />
            <span>Admin</span>
          </NavLink>
        )}
      </nav>

      {/* User info + signout */}
      <div className="px-3 pb-4 border-t border-[#1a1a2e] pt-4">
        <div className="flex items-center gap-3 px-3 mb-3">
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`}
            alt={user?.name}
            className="w-9 h-9 rounded-full object-cover bg-[#1a1a2e]"
          />
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-semibold truncate">{user?.name}</div>
            <div className="text-[#555] text-xs truncate">{user?.points?.toLocaleString()} pts</div>
          </div>
        </div>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[#555] hover:text-red-400 hover:bg-[#1a1a2e] transition-colors"
        >
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
