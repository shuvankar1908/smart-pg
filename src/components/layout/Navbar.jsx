import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  Moon,
  Sun,
  Bell,
  HardDrive,
  Database,
  Menu,
  ChevronRight,
  Home,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  LogIn,
  LogOut,
  User,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Navbar({ onToggleMobileNav }) {
  const {
    settings,
    isSupabase,
    notifications,
    setCurrentPage,
    setShowSetupWizard
  } = useApp();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, signOut } = useAuth();

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close menus when clicked outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section: Mobile menu toggle + Logo & Room pill */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onToggleMobileNav}
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => setCurrentPage('landing')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/25 group-hover:scale-105 transition">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <div className="hidden sm:block">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                  Smart PG <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">Tracker</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block -mt-0.5">Electricity & Bill Manager</span>
              </div>
            </button>

            {/* Room & PG Quick Badge */}
            <button
              onClick={() => setShowSetupWizard(true)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 text-xs font-semibold transition group"
              title="Click to edit PG & Room details"
            >
              <Home className="w-3.5 h-3.5 text-brand-500" />
              <span className="max-w-[140px] truncate">{settings?.pgName || 'PG'}</span>
              <span className="text-slate-400">•</span>
              <span className="font-mono text-brand-600 dark:text-brand-400">Room {settings?.roomNumber || '—'}</span>
            </button>
          </div>

          {/* Right section: Storage Mode, Notifications, Theme, Auth Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Storage Mode Badge */}
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                isSupabase
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
              }`}
              title={
                isSupabase
                  ? 'Supabase project URL and public key are configured; connection is verified when a request succeeds.'
                  : 'Running in Local Demo Mode. Data is stored safely in your browser.'
              }
            >
              {isSupabase ? (
                <>
                  <Database className="w-3 h-3 text-emerald-500" />
                  <span>Supabase Configured</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3 h-3 text-amber-500" />
                  <span>Demo Mode (Local)</span>
                </>
              )}
            </div>

            {/* Notifications Menu */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
                )}
              </button>

              {/* Notification Dropdown Panel */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 animate-fadeIn z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">In-App Notifications</h4>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                        {notifications.length}
                      </span>
                    </div>
                    <button
                      onClick={() => setShowNotifMenu(false)}
                      className="text-slate-400 hover:text-slate-600 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-80 overflow-y-auto py-1">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                        All systems running normally. No warnings!
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          className="py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-xl transition cursor-pointer"
                          onClick={() => {
                            if (notif.link) setCurrentPage(notif.link);
                            setShowNotifMenu(false);
                          }}
                        >
                          <div className={`p-1.5 rounded-lg mt-0.5 shrink-0 ${
                            notif.type === 'danger'
                              ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
                              : notif.type === 'warning'
                              ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                              : 'bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400'
                          }`}>
                            {notif.type === 'danger' ? (
                              <AlertTriangle className="w-4 h-4" />
                            ) : notif.type === 'warning' ? (
                              <AlertTriangle className="w-4 h-4" />
                            ) : (
                              <Info className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex-1 text-xs">
                            <p className="font-semibold text-slate-900 dark:text-white">{notif.title}</p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">{notif.message}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 self-center" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle (Light / Dark) */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-slate-600 hover:text-brand-600" />
              ) : (
                <Sun className="w-5 h-5 text-amber-400 hover:text-amber-300" />
              )}
            </button>

            {/* Authentication Profile / Sign In Button */}
            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
                  title="Account Profile"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-600 to-sky-400 text-white font-extrabold flex items-center justify-center text-xs shadow-xs">
                    {user?.fullName?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden md:block text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">
                    {user?.fullName?.split(' ')[0] || 'Resident'}
                  </span>
                </button>

                {/* Profile Popup Menu */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 animate-fadeIn z-50">
                    <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{user?.fullName}</p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                      <div className="flex items-center gap-1.5 mt-2 text-[10px] text-brand-600 dark:text-brand-400 font-semibold bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-md inline-flex">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Room {settings?.roomNumber || '204'} Resident</span>
                      </div>
                    </div>

                    <div className="pt-3 space-y-1">
                      <button
                        onClick={() => {
                          setCurrentPage('settings');
                          setShowProfileMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        Account Settings
                      </button>

                      <button
                        onClick={async () => {
                          await signOut();
                          setShowProfileMenu(false);
                          setCurrentPage('login');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setCurrentPage('login')}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/25 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
