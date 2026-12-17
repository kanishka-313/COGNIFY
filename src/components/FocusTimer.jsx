import React, { useEffect, useState, useRef } from 'react';
import { Play, Pause, RotateCcw, Flame, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';
import { playCompletionChime } from '../utils/sound';
import { getTodayISO } from '../utils/dateUtils';

const MODES = {
  focus: { label: 'Focus', minutes: 25, color: '#7C3AED', bgPill: 'bg-violet-50 text-violet-700' },
  short: { label: 'Short Break', minutes: 5, color: '#10B981', bgPill: 'bg-emerald-50 text-emerald-700' },
  long: { label: 'Long Break', minutes: 15, color: '#6366F1', bgPill: 'bg-indigo-50 text-indigo-700' },
};

export default function FocusTimer({
  tasks,
  focusSessions,
  preselectedTaskId,
  onCompleteFocusSession,
}) {
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(
    preselectedTaskId || pendingTasks[0]?.id || ''
  );

  const completedRef = useRef(false);

  const totalSeconds = MODES[mode].minutes * 60;
  const progress = (totalSeconds - secondsLeft) / totalSeconds;

  const activeTask =
    pendingTasks.find((t) => t.id === selectedTaskId) ||
    tasks.find((t) => t.id === selectedTaskId) ||
    null;

  useEffect(() => {
    if (preselectedTaskId) {
      setSelectedTaskId(preselectedTaskId);
    } else if (!selectedTaskId && pendingTasks.length > 0) {
      setSelectedTaskId(pendingTasks[0].id);
    }
  }, [preselectedTaskId, pendingTasks, selectedTaskId]);

  const handleModeSwitch = (nextMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODES[nextMode].minutes * 60);
    completedRef.current = false;
  };

  const triggerSessionCompletion = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsRunning(false);
    playCompletionChime();

    if (mode === 'focus') {
      onCompleteFocusSession({
        taskId: activeTask?.id || null,
        taskTitle: activeTask?.title || 'General Study Session',
        subject: activeTask?.subject || 'General Study',
        durationMinutes: MODES.focus.minutes,
      });
    }
  };

  useEffect(() => {
    if (!isRunning) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerSessionCompletion();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, mode, activeTask]);

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(MODES[mode].minutes * 60);
    completedRef.current = false;
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  // SVG Ring geometry
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const today = getTodayISO();
  const todaySessions = focusSessions.filter((s) => s.date === today);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Circular Timer Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-soft flex flex-col items-center">
          {/* Mode Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl mb-6">
            {Object.entries(MODES).map(([key, cfg]) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  onClick={() => handleModeSwitch(key)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {cfg.label} ({String(cfg.minutes).padStart(2, '0')}:00)
                </button>
              );
            })}
          </div>

          {/* Active Task Link Dropdown */}
          <div className="w-full max-w-md mb-6">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-violet-600" />
              Currently Studying
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-medium rounded-xl border border-slate-200 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            >
              <option value="">General Study Session</option>
              {pendingTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.subject} — {t.title}
                </option>
              ))}
            </select>
          </div>

          {/* Circular Progress Ring */}
          <div className="relative flex items-center justify-center my-2">
            <svg className="w-64 h-64 -rotate-90" viewBox="0 0 260 260">
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="12"
              />
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke={MODES[mode].color}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-2 ${MODES[mode].bgPill}`}
              >
                {MODES[mode].label}
              </span>
              <div className="font-display text-5xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                {mins}:{secs}
              </div>
              <p className="text-xs text-slate-500 mt-2 truncate max-w-[170px]">
                {mode === 'focus'
                  ? activeTask?.title || 'Deep Focus'
                  : 'Rest your eyes & hydrate'}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={() => {
                if (secondsLeft === 0) handleReset();
                setIsRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-sm transition-all"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  {secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume' : 'Start'}
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          {mode === 'focus' && (
            <button
              type="button"
              onClick={() => {
                triggerSessionCompletion();
                setSecondsLeft(MODES.focus.minutes * 60);
                completedRef.current = false;
              }}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-violet-600 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Complete &amp; log focus session now
            </button>
          )}
        </div>

        {/* Right: Today's Completed Focus Sessions */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Focus Session Log
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Automatically synced with Dashboard &amp; Analytics
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-bold">
              <Flame className="w-3.5 h-3.5" />
              {todaySessions.length} today
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-200/60 mb-4">
            <p className="text-xs font-semibold text-violet-900">Total Focus Completed</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-display text-2xl font-bold text-violet-700">
                {focusSessions.length} sessions
              </span>
              <span className="text-xs text-violet-600">
                ({focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0)} total mins)
              </span>
            </div>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-80 pr-1">
            {focusSessions.length === 0 ? (
              <div className="py-10 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
                <Flame className="w-7 h-7 text-violet-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600">No focus sessions yet</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Start the timer on the left to log your first deep-focus session.
                </p>
              </div>
            ) : (
              [...focusSessions].reverse().map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {session.taskTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {session.subject} • {session.date}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600">
                  {session.durationMinutes}m
                </span>
              </div>
            ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
