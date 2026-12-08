import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookmarkCheck,
  Compass,
  History,
  Home,
  LogOut,
  Map,
  Menu,
  Moon,
  ParkingCircle,
  PlusCircle,
  Settings,
  Sun,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import { Badge } from '@/components/ui/Badge';
import { LpuBrandLogo } from '@/components/brand/LpuLogo';
import { getResolvedTheme, getStoredThemePreference, toggleThemeQuick } from '@/lib/theme';

const NAV_LINKS = [
  { label: 'Overview', to: '/dashboard', icon: Home },
  { label: 'Save Parking', to: '/save-parking', icon: PlusCircle },
  { label: 'My Parking', to: '/my-parking', icon: BookmarkCheck },
  { label: 'Find My Vehicle', to: '/find-vehicle', icon: Compass },
  { label: 'Parking Availability', to: '/availability', icon: ParkingCircle },
  { label: 'Parking History', to: '/history', icon: History },
  { label: 'Profile', to: '/profile', icon: UserCircle },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export const DashboardLayout: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, actions, children }) => {
  const { user, mode, logout } = useAuth();
  const { activeSession } = useParking();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    getResolvedTheme(getStoredThemePreference())
  );

  const handleToggleTheme = () => {
    const next = toggleThemeQuick();
    setResolvedTheme(getResolvedTheme(next));
  };

  const handleLogout = async () => {
    await logout();
    showToast({ type: 'info', title: 'Signed out', description: 'See you next time!' });
    navigate('/login');
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Dashboard sidebar" className="flex-1 space-y-1 px-3 py-4">
      {NAV_LINKS.map((item) => {
        const Icon = item.icon;
        const showActiveDot = item.to === '/find-vehicle' && Boolean(activeSession);
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-brandnavy-700 text-white shadow-sm dark:bg-electric-600'
                  : 'text-slate-600 hover:bg-iceblue-50 hover:text-brandnavy-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </span>
            {showActiveDot && (
              <span
                className="h-2 w-2 rounded-full bg-parkgreen-500 ring-2 ring-white dark:ring-slate-900"
                title="Active parking session"
              />
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-iceblue-50/40 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-iceblue-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-4 py-4 dark:border-slate-800">
          <Link to="/">
            <LpuBrandLogo compact />
          </Link>
        </div>

        {renderNavLinks()}

        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          {mode === 'demo' && (
            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
              <span className="font-bold">Demo Mode:</span> Local Express persistence active.
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 dark:border-slate-800">
              <LpuBrandLogo compact />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
            <div className="border-t border-slate-100 p-3 dark:border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-iceblue-200/80 bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-iceblue-200 bg-iceblue-50 text-brandnavy-700 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-extrabold tracking-tight text-brandnavy-700 sm:text-xl dark:text-white">
                    {title}
                  </h1>
                  {mode === 'demo' && <Badge variant="amber">Demo Mode</Badge>}
                </div>
                {subtitle && (
                  <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {actions}
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <Link
                to="/profile"
                className="hidden items-center gap-2 rounded-xl border border-iceblue-200 bg-iceblue-50 px-3 py-1.5 text-xs font-semibold text-brandnavy-700 transition hover:bg-iceblue-100 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brandnavy-700 text-[11px] font-bold text-white dark:bg-electric-600">
                  {(user?.full_name || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user?.full_name || 'Student'}</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Nav matching Figma: Home | Map | History | Profile */}
        <nav
          aria-label="Mobile quick actions"
          className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-iceblue-200 bg-white/95 py-1.5 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
        >
          {[
            { label: 'Home', to: '/dashboard', icon: Home },
            { label: 'Map', to: '/find-vehicle', icon: Map },
            { label: 'History', to: '/history', icon: History },
            { label: 'Profile', to: '/profile', icon: UserCircle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold ${
                    isActive
                      ? 'text-brandnavy-700 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
