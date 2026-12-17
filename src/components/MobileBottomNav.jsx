import React from 'react';
import {
  LayoutDashboard,
  CalendarRange,
  Timer,
  SmilePlus,
  Sparkles,
} from 'lucide-react';

const MOBILE_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'Planner', icon: CalendarRange },
  { id: 'timer', label: 'Focus', icon: Timer },
  { id: 'mood', label: 'Mood', icon: SmilePlus },
  { id: 'assistant', label: 'AI', icon: Sparkles },
];

export default function MobileBottomNav({ activeTab, onSelectTab, missedCount }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all ${
                isActive
                  ? 'text-violet-700 bg-violet-50/90'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon
                className={`w-5 h-5 mb-0.5 transition-transform ${
                  isActive ? 'text-violet-600 scale-105' : 'text-slate-400'
                }`}
              />
              <span className={`text-[10px] font-semibold ${isActive ? 'text-violet-700' : ''}`}>
                {tab.label}
              </span>

              {tab.id === 'planner' && missedCount > 0 && (
                <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
