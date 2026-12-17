import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  Smile,
  ArrowRight,
  Timer,
  Sparkles,
  CalendarClock,
  Zap,
  BatteryLow,
  BatteryMedium,
  Circle,
  Check,
  Pencil,
  Play,
  AlertCircle,
  CalendarArrowUp,
  Scissors,
  Target,
  Plus,
} from 'lucide-react';
import {
  computeStudyStreak,
  formatDatePretty,
  formatFullDateToday,
  getDaysUntil,
  getGreeting,
  getTodayISO,
  getUrgencyMeta,
} from '../utils/dateUtils';
import { getSubjectColor, MOOD_OPTIONS } from '../utils/storage';
import ExamCountdownStrip from './ExamCountdownStrip';

const ENERGY_LEVELS = [
  { id: 'Low', label: 'Low Energy', icon: BatteryLow, activeClass: 'bg-rose-500 text-white border-rose-500' },
  { id: 'Medium', label: 'Medium Energy', icon: BatteryMedium, activeClass: 'bg-amber-500 text-white border-amber-500' },
  { id: 'High', label: 'High Energy', icon: Zap, activeClass: 'bg-emerald-500 text-white border-emerald-500' },
];

export default function Dashboard({
  studentName,
  major,
  subjects = [],
  onUpdateStudentName,
  energyLevel,
  onChangeEnergy,
  tasks,
  todaySchedule,
  moodLogs,
  focusSessions,
  onToggleScheduleBlock,
  onMarkBlockStatus,
  onRescueShiftTomorrow,
  onRescueSplitLight,
  onStartFocusForTask,
  onNavigate,
  onQuickReplan,
}) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(studentName);

  const today = getTodayISO();
  const streakDays = computeStudyStreak(tasks, focusSessions);

  const tasksCompletedToday = tasks.filter(
    (t) => t.status === 'completed' && t.completedAt === today
  ).length;

  const upcoming72h = tasks.filter((t) => {
    if (t.status !== 'pending') return false;
    const days = getDaysUntil(t.deadline);
    return days >= 0 && days <= 3;
  });

  const focusToday = focusSessions.filter((s) => s.date === today);
  const focusMinutesToday = focusToday.reduce((sum, s) => sum + s.durationMinutes, 0);

  const latestMood = moodLogs[moodLogs.length - 1];
  const moodOption = latestMood
    ? MOOD_OPTIONS.find((m) => m.value === latestMood.mood) || MOOD_OPTIONS[3]
    : null;

  const sortedDeadlines = tasks
    .filter((t) => t.status === 'pending')
    .sort((a, b) => getDaysUntil(a.deadline) - getDaysUntil(b.deadline))
    .slice(0, 5);

  const completedBlocksCount = todaySchedule.filter((b) => b.status === 'done').length;
  const totalBlocksCount = todaySchedule.length;
  const goalPercent =
    totalBlocksCount > 0 ? Math.round((completedBlocksCount / totalBlocksCount) * 100) : 0;

  // Mini SVG Daily Goal Ring geometry
  const ringRadius = 19;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - goalPercent / 100);

  const saveInlineName = (e) => {
    if (e) e.preventDefault();
    const cleaned = draftName.trim();
    if (cleaned) {
      onUpdateStudentName(cleaned);
    } else {
      setDraftName(studentName);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-violet-600 to-indigo-600 p-5 sm:p-6 text-white shadow-card">
        <div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute right-20 -bottom-14 w-40 h-40 rounded-full bg-indigo-400/20 blur-xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-100">
                {formatFullDateToday()}
              </p>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-amber-200">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                {streakDays > 0 ? `${streakDays}-day streak` : 'Start your streak'}
              </span>
              {major && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-medium text-violet-100">
                  {major}
                </span>
              )}
            </div>

            {!editingName ? (
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  {getGreeting()}, {studentName}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(studentName);
                    setEditingName(true);
                  }}
                  title="Edit your name"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-violet-100 hover:text-white transition-colors"
                  aria-label="Edit student name"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={saveInlineName} className="flex items-center gap-2 mt-1">
                <span className="font-display text-xl sm:text-2xl font-bold">
                  {getGreeting()},
                </span>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setEditingName(false)}
                  autoFocus
                  maxLength={24}
                  className="px-3 py-1 rounded-xl bg-white text-slate-900 font-display text-lg font-bold w-40 focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                >
                  Save
                </button>
              </form>
            )}

            <p className="text-sm text-violet-100 mt-1 max-w-xl">
              Think Smarter. Study Better. Live Balanced. Your schedule adapts gently to how you feel today.
            </p>
          </div>

          {/* Right side: Daily Goal Ring + Inline Energy Switcher */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Daily Goal Ring */}
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 flex items-center gap-3.5">
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle
                    cx="24"
                    cy="24"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r={ringRadius}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-[11px] font-bold text-white">{goalPercent}%</span>
              </div>
              <div className="min-w-[128px]">
                <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-violet-100">
                  <Target className="w-3 h-3" />
                  Daily Target
                </div>
                <p className="text-xs font-bold text-white mt-0.5">
                  {totalBlocksCount > 0
                    ? `${completedBlocksCount}/${totalBlocksCount} blocks completed`
                    : 'No blocks yet'}
                </p>
                <div className="w-full h-1.5 rounded-full bg-white/20 mt-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${goalPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Energy Switcher */}
            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-100 mb-2">
                Today&apos;s Energy
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ENERGY_LEVELS.map((lvl) => {
                  const Icon = lvl.icon;
                  const active = energyLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      onClick={() => onChangeEnergy(lvl.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? `${lvl.activeClass} shadow-sm`
                          : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {lvl.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exam Countdown Strip */}
      <ExamCountdownStrip
        tasks={tasks}
        actionLabel="Start Focus"
        onActionClick={(task) => onStartFocusForTask(task.id)}
      />

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-soft hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-slate-500">Completed Today</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display text-2xl font-bold text-slate-900">
              {tasksCompletedToday}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {totalBlocksCount > 0
                ? `tasks (${completedBlocksCount}/${totalBlocksCount} blocks)`
                : 'completed'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-soft hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-slate-500">Deadlines (72h)</span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display text-2xl font-bold text-slate-900">
              {upcoming72h.length}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {upcoming72h.length === 0
                ? 'upcoming'
                : upcoming72h.length === 1
                ? 'task due soon'
                : 'due in 3 days'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-soft hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-slate-500">Focus Sessions</span>
            <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display text-2xl font-bold text-slate-900">
              {focusToday.length}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ({focusMinutesToday}m today)
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-soft hover:shadow-card transition-shadow">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-slate-500">Mood Score</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Smile className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            {moodOption ? (
              <>
                <span className="font-display text-2xl font-bold text-slate-900">
                  {moodOption.emoji} {latestMood.mood}/5
                </span>
                <span className="text-xs text-slate-500 font-medium">{moodOption.label}</span>
              </>
            ) : (
              <>
                <span className="font-display text-2xl font-bold text-slate-400">—</span>
                <span className="text-xs text-slate-500 font-medium">No check-in yet</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Schedule Snapshot */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-soft flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Today&apos;s Schedule Snapshot
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Check off blocks, start a Focus sprint, or rescue a missed task guilt-free
              </p>
            </div>
            <button
              onClick={() => onNavigate('planner')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700 shrink-0"
            >
              Open Planner
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todaySchedule.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <CalendarClock className="w-8 h-8 text-violet-400 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No study plan for today yet</p>
              <p className="text-xs text-slate-500 mt-1 mb-4 max-w-xs">
                {tasks.some((t) => t.status === 'pending')
                  ? `Generate a balanced schedule matched to your ${energyLevel.toLowerCase()} energy.`
                  : 'Add an assignment, exam, or revision topic to build your adaptive schedule.'}
              </p>
              {tasks.some((t) => t.status === 'pending') ? (
                <button
                  onClick={onQuickReplan}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Adaptive Schedule
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('planner')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Your First Task
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {todaySchedule.map((block) => {
                const isDone = block.status === 'done';
                const isMissed = block.status === 'missed';
                const dotColor = getSubjectColor(block.subject, subjects);

                return (
                  <div
                    key={block.id}
                    className={`rounded-xl border p-3.5 transition-all ${
                      isDone
                        ? 'bg-emerald-50/40 border-emerald-200/70'
                        : isMissed
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-white border-slate-200/80 hover:border-violet-200 hover:bg-violet-50/20'
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <button
                        onClick={() => onToggleScheduleBlock(block.id)}
                        className={`w-6 h-6 mt-0.5 sm:mt-0 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 text-transparent hover:border-violet-500'
                        }`}
                        aria-label={`Mark ${block.title} complete`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-3 h-3" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                            title={block.subject}
                          />
                          <span
                            className={`text-sm font-semibold truncate ${
                              isDone ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {block.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold shrink-0">
                            {block.durationMinutes}m
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 flex-wrap">
                          <span className="font-medium text-slate-600">{block.subject}</span>
                          <span>•</span>
                          <span>
                            {block.startTime} – {block.endTime}
                          </span>
                        </div>
                      </div>

                      {/* Subtle Start Focus + Missed Actions on uncompleted blocks */}
                      {!isDone && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onStartFocusForTask(block.taskId)}
                            title="Start Focus Timer with this task"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 text-[11px] font-semibold transition-colors"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span className="hidden sm:inline">Start Focus</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onMarkBlockStatus(block.id, isMissed ? 'pending' : 'missed')
                            }
                            title="Missed this block? Get rescue options"
                            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                              isMissed
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-500 border-slate-200 hover:text-rose-600 hover:border-rose-200'
                            }`}
                          >
                            <AlertCircle className="w-3 h-3" />
                            <span className="hidden sm:inline">
                              {isMissed ? 'Missed' : 'Missed'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Smart "I Missed a Task" Guilt-Free Rescue Options */}
                    {isMissed && (
                      <div className="mt-3 pt-2.5 border-t border-rose-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 animate-fade-in">
                        <p className="text-[11px] font-medium text-rose-800">
                          No stress—how would you like to rescue this?
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRescueShiftTomorrow(block)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-rose-200 text-[11px] font-semibold transition-colors"
                          >
                            <CalendarArrowUp className="w-3 h-3 text-indigo-600" />
                            Shift to Tomorrow
                          </button>
                          <button
                            type="button"
                            onClick={() => onRescueSplitLight(block)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-semibold transition-colors"
                          >
                            <Scissors className="w-3 h-3" />
                            15m Light Review
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Quick Actions + Upcoming Deadlines */}
        <div className="lg:col-span-5 space-y-5">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-soft">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">Quick Actions</h2>
            <p className="text-xs text-slate-500 mb-4">Stay steady with one-click tools</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
              <button
                onClick={() => onNavigate('timer')}
                className="flex items-center justify-between p-3.5 rounded-xl bg-violet-50/70 hover:bg-violet-100/70 border border-violet-200/70 text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                    <Timer className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Jump to Focus Timer</p>
                    <p className="text-[11px] text-slate-500">Start a calm 25m Pomodoro sprint</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-violet-600 shrink-0" />
              </button>

              <button
                onClick={() => onNavigate('mood')}
                className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50/60 hover:bg-emerald-100/70 border border-emerald-200/70 text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Smile className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Log Mood &amp; Energy</p>
                    <p className="text-[11px] text-slate-500">Daily wellbeing check-in</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
              </button>

              <button
                onClick={onQuickReplan}
                className="flex items-center justify-between p-3.5 rounded-xl bg-indigo-50/70 hover:bg-indigo-100/70 border border-indigo-200/70 text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Replan My Day</p>
                    <p className="text-[11px] text-slate-500">
                      Adapt schedule to {energyLevel} energy
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
              </button>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Upcoming Deadlines
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Color-coded by urgency</p>
              </div>
              <button
                onClick={() => onNavigate('planner')}
                className="text-xs font-semibold text-violet-600 hover:text-violet-700"
              >
                + Add Task
              </button>
            </div>

            {sortedDeadlines.length === 0 ? (
              <div className="text-center py-6 bg-slate-50/70 rounded-xl border border-dashed border-slate-200 px-4">
                <p className="text-xs font-medium text-slate-600">No upcoming deadlines yet</p>
                <p className="text-[11px] text-slate-400 mt-1 mb-3">
                  Add an assignment or exam to track urgency automatically.
                </p>
                <button
                  onClick={() => onNavigate('planner')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sortedDeadlines.map((task) => {
                  const urgency = getUrgencyMeta(task.deadline);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/60"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {task.subject} • {task.type} • {formatDatePretty(task.deadline)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${urgency.badgeClass}`}
                      >
                        {urgency.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
