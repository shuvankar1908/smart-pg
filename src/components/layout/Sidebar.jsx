import React from 'react';
import {
  LayoutDashboard,
  Tv,
  Calculator,
  TrendingDown,
  Users,
  PiggyBank,
  BarChart3,
  History,
  Settings,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Sidebar({ onCloseMobile }) {
  const {
    currentPage,
    setCurrentPage,
    appliances,
    roommates,
    budgetAnalysis
  } = useApp();
  const { isAuthenticated, user } = useAuth();

  const pendingRoommates = roommates.filter(r => r.paymentStatus === 'Pending' && r.active !== false).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'appliances', label: 'Appliances', icon: Tv, badge: appliances.length },
    { id: 'calculator', label: 'Calculator', icon: Calculator },
    { id: 'predictor', label: 'Bill Predictor', icon: Sparkles },
    { id: 'roommates', label: 'Roommates & Split', icon: Users, badge: pendingRoommates > 0 ? `${pendingRoommates} due` : null, badgeColor: 'amber' },
    { id: 'budget', label: 'Budget & Savings', icon: PiggyBank },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'history', label: 'Bill History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
    ...(!isAuthenticated ? [{ id: 'login', label: 'Resident Login', icon: Lock }] : [])
  ];

  const handleNavClick = (id) => {
    setCurrentPage(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className="w-64 shrink-0 flex flex-col justify-between h-[calc(100vh-4rem)] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 select-none">
      <div className="space-y-6">
        {/* Navigation Section */}
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Main Menu
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge !== null && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : item.badgeColor === 'amber'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Mini Budget Widget */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div
          onClick={() => handleNavClick('budget')}
          className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 cursor-pointer hover:border-brand-300 transition group"
        >
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-brand-500" /> Monthly Budget
            </span>
            <span className={`font-bold font-mono ${
              budgetAnalysis.status === 'danger'
                ? 'text-rose-600 dark:text-rose-400'
                : budgetAnalysis.status === 'warning'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}>
              {budgetAnalysis.usagePercentage}%
            </span>
          </div>

          <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetAnalysis.status === 'danger'
                  ? 'bg-rose-500'
                  : budgetAnalysis.status === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, budgetAnalysis.usagePercentage)}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 truncate">
            ₹{budgetAnalysis.estimatedCost} / ₹{budgetAnalysis.budget}
          </p>
        </div>

        <div className="px-2 text-center">
          <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            Smart PG • College Mini Project
          </p>
        </div>
      </div>
    </aside>
  );
}
