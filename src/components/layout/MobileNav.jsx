import React from 'react';
import {
  LayoutDashboard,
  Tv,
  Calculator,
  Users,
  Settings,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import Sidebar from './Sidebar.jsx';

export default function MobileNav({ isOpen, onClose }) {
  const { currentPage, setCurrentPage } = useApp();

  const quickNav = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'appliances', label: 'Appliances', icon: Tv },
    { id: 'calculator', label: 'Calc', icon: Calculator },
    { id: 'roommates', label: 'Roommates', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Slide-over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          <div className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-slate-900 shadow-2xl z-10">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">Navigation</span>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <Sidebar onCloseMobile={onClose} />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Bar on Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around no-print">
        {quickNav.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 font-medium'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
