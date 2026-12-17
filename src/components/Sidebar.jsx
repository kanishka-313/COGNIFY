import React from 'react';
import {
  LayoutDashboard,
  CalendarRange,
  SmilePlus,
  Sparkles,
  Timer,
  BarChart3,
  Settings,
  X,
  BrainCircuit,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'Adaptive Planner', icon: CalendarRange, badge: 'Smart' },
  { id: 'mood', label: 'Mood & Energy', icon: SmilePlus },
  { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'timer', label: 'Focus Timer', icon: Timer },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  studentName,
  userEmail,
  isDemo,
  energyLevel,
  missedCount,
  hasApiKey,
  onOpenSettings,
  onLogout,
}) {
  const energyBadgeStyle =
    energyLevel === 'High'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : energyLevel === 'Low'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80 w-72 select-none">
      {/* Brand Header */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-sm">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-lg tracking-tight text-slate-900">
                COGNIFY
              </span>
            </div>
            <p className="text-[11px] leading-tight text-slate-500 font-medium">
              Think Smarter. Study Better.
            </p>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-violet-50 text-violet-700 shadow-sm ring-1 ring-violet-200/70'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-[18px] h-[18px] transition-colors ${
                    isActive ? 'text-violet-600' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.id === 'planner' && missedCount > 0 ? (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-rose-100 text-rose-600">
                  {missedCount} missed
                </span>
              ) : item.badge ? (
                <span
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                    isActive
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom Status & Actions */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 p-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-slate-800 truncate">{studentName}</span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${energyBadgeStyle}`}
            >
              {energyLevel}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate mb-1.5">
            {isDemo ? 'Demo Workspace' : userEmail}
          </p>
          <p className="text-[11px] text-slate-500">
            {hasApiKey ? (
              <span className="text-emerald-600 font-medium">● Gemini 2.5 Flash connected</span>
            ) : (
              <span>● Smart local AI active</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            Settings
          </button>
          <button
            onClick={onLogout}
            title="Log out of Cognify"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <aside className="hidden lg:block shrink-0 h-screen sticky top-0 z-20">{content}</aside>
  );
}
