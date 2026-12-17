import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { CheckCircle2, Clock, Flame, Smile, BarChart3 } from 'lucide-react';
import { addDaysISO, getDayShortName } from '../utils/dateUtils';
import { getSubjectColor } from '../utils/storage';

const ENERGY_NUMERIC = { Low: 1.5, Medium: 3, High: 4.5 };

export default function Analytics({ tasks, moodLogs, focusSessions, subjects = [] }) {
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  const avgWeeklyMood = useMemo(() => {
    const recent = moodLogs.slice(-7);
    if (!recent.length) return null;
    const sum = recent.reduce((acc, l) => acc + l.mood, 0);
    return (sum / recent.length).toFixed(1);
  }, [moodLogs]);

  // Weekly Productivity Bar Chart: 7-day rolling window (-3 days to +3 days around today)
  const weeklyProductivityData = useMemo(() => {
    const days = [];
    for (let offset = -3; offset <= 3; offset += 1) {
      const iso = addDaysISO(offset);
      const completedCount = tasks.filter(
        (t) => t.status === 'completed' && (t.completedAt === iso || t.deadline === iso)
      ).length;
      const pendingCount = tasks.filter(
        (t) => t.status === 'pending' && t.deadline === iso
      ).length;

      days.push({
        day: offset === 0 ? 'Today' : getDayShortName(iso),
        Completed: completedCount,
        Pending: pendingCount,
      });
    }
    return days;
  }, [tasks]);

  // Mood & Energy Trend Area Chart (last 7 check-ins)
  const moodTrendData = useMemo(() => {
    return moodLogs.slice(-7).map((log) => ({
      day: getDayShortName(log.date),
      Mood: log.mood,
      Energy: ENERGY_NUMERIC[log.energy] ?? 3,
      Stress: log.stress,
    }));
  }, [moodLogs]);

  // Subject Distribution Pie/Donut Chart (study minutes across tasks + focus sessions)
  const subjectData = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      map.set(t.subject, (map.get(t.subject) || 0) + (Number(t.durationMinutes) || 30));
    });
    focusSessions.forEach((s) => {
      map.set(s.subject, (map.get(s.subject) || 0) + (Number(s.durationMinutes) || 25));
    });

    return Array.from(map.entries()).map(([name, minutes]) => ({
      name,
      shortName: name.length > 18 ? `${name.slice(0, 16)}…` : name,
      value: minutes,
      color: getSubjectColor(name, subjects),
    }));
  }, [tasks, focusSessions, subjects]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Productivity &amp; Wellbeing Analytics
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Live insights across your tasks, focus sessions, mood, and subject balance
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Completed Tasks</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-slate-900">{completedTasks.length}</p>
          <p className="text-xs text-emerald-600 font-medium mt-0.5">Steady momentum</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Pending Tasks</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-slate-900">{pendingTasks.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Queued in Adaptive Planner</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Total Focus Sessions</span>
            <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-slate-900">{focusSessions.length}</p>
          <p className="text-xs text-violet-600 font-medium mt-0.5">
            {focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0)} mins deep focus
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Average Weekly Mood</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Smile className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-slate-900">
            {avgWeeklyMood ? `${avgWeeklyMood} / 5` : '— / 5'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {moodLogs.length > 0
              ? `Across last ${Math.min(7, moodLogs.length)} logs`
              : 'No mood logs yet'}
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Productivity Bar Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
          <h2 className="font-display text-base font-bold text-slate-900 mb-1">
            Weekly Productivity (Completed vs. Pending)
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Task distribution across your 7-day window
          </p>
          <div className="h-72 w-full">
            {tasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 px-4">
                <BarChart3 className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">
                  Complete tasks or focus sessions to see your weekly trends
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Your real completed and pending task counts will appear here automatically.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProductivityData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar dataKey="Completed" fill="#10B981" radius={[6, 6, 0, 0]} barSize={22} />
                  <Bar dataKey="Pending" fill="#7C3AED" radius={[6, 6, 0, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Mood, Energy & Stress Trend Area Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
          <h2 className="font-display text-base font-bold text-slate-900 mb-1">
            Mood, Energy &amp; Stress Trends
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Last 7 check-ins (1–5 scale: higher Energy/Mood, lower Stress is healthier)
          </p>
          <div className="h-72 w-full">
            {moodLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 px-4">
                <Smile className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">
                  Log mood check-ins to visualize energy and stress trends
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Your daily mood, energy, and stress trajectory will render here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={moodTrendData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="stressFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Area
                    type="monotone"
                    dataKey="Energy"
                    stroke="#7C3AED"
                    strokeWidth={2.5}
                    fill="url(#energyFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Mood"
                    stroke="#10B981"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                  <Area
                    type="monotone"
                    dataKey="Stress"
                    stroke="#F43F5E"
                    strokeWidth={2}
                    fill="url(#stressFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Subject Distribution Donut Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Study Time by Subject
            </h2>
            <p className="text-xs text-slate-500">
              Total allocated task &amp; focus session minutes per subject
            </p>
          </div>
        </div>

        {subjectData.length === 0 ? (
          <div className="py-12 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
            <Flame className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">
              Complete tasks or focus sessions to see your weekly trends
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Subject breakdowns appear automatically as you add tasks or log Pomodoro sessions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subjectData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={98}
                  paddingAngle={3}
                >
                  {subjectData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} mins`, 'Allocated Time']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="md:col-span-6 space-y-2.5">
            {subjectData.map((item) => {
              const total = subjectData.reduce((a, b) => a + b.value, 0) || 1;
              const pct = Math.round((item.value / total) * 100);
              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs font-semibold text-slate-700 truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-medium shrink-0">
                    {item.value}m ({pct}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
