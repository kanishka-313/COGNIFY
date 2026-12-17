import React, { useEffect, useState } from 'react';
import {
  Plus,
  Sparkles,
  RefreshCw,
  Check,
  AlertCircle,
  Clock,
  Trash2,
  CalendarArrowUp,
  BatteryLow,
  BatteryMedium,
  Zap,
  Coffee,
  CheckCircle2,
  Scissors,
  Play,
  BookOpen,
} from 'lucide-react';
import { getEnergyProfile } from '../utils/adaptiveScheduler';
import {
  addDaysISO,
  formatDatePretty,
  formatMinutesToHours,
  getDaysUntil,
  getUrgencyMeta,
} from '../utils/dateUtils';
import { getSubjectColor } from '../utils/storage';
import ExamCountdownStrip from './ExamCountdownStrip';

export default function AdaptivePlanner({
  tasks,
  subjects = [],
  todaySchedule,
  energyLevel,
  dailyCapacityHours,
  lastScheduleMeta,
  onChangeEnergy,
  onChangeCapacity,
  onAddTask,
  onDeleteTask,
  onToggleTaskComplete,
  onGenerateSchedule,
  onMarkBlockStatus,
  onReplanDay,
  onRescueShiftTomorrow,
  onRescueSplitLight,
  onStartFocusForTask,
  isGenerating,
  deferredBanner,
}) {
  const [subject, setSubject] = useState(subjects[0] || '__custom__');
  const [customSubject, setCustomSubject] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Assignment');
  const [deadline, setDeadline] = useState(addDaysISO(2));
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [difficulty, setDifficulty] = useState('Medium');
  const [priority, setPriority] = useState('Medium');
  const [taskFilter, setTaskFilter] = useState('pending');

  useEffect(() => {
    if (subjects.length > 0 && subject === '__custom__' && !customSubject) {
      setSubject(subjects[0]);
    }
  }, [subjects, subject, customSubject]);

  const energyProfile = getEnergyProfile(energyLevel);
  const missedBlocks = todaySchedule.filter((b) => b.status === 'missed');
  const doneMinutes = todaySchedule
    .filter((b) => b.status === 'done')
    .reduce((sum, b) => sum + b.durationMinutes, 0);
  const totalScheduledMinutes = todaySchedule.reduce((sum, b) => sum + b.durationMinutes, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalSubject =
      subject === '__custom__'
        ? customSubject.trim() || 'General Study'
        : subject || 'General Study';
    onAddTask({
      subject: finalSubject,
      title: title.trim(),
      type,
      deadline,
      durationMinutes: Number(durationMinutes) || 45,
      difficulty,
      priority,
    });

    setTitle('');
    if (subject === '__custom__') {
      setCustomSubject('');
    }
  };

  const filteredTasks = tasks
    .filter((t) => (taskFilter === 'all' ? true : t.status === taskFilter))
    .sort((a, b) => getDaysUntil(a.deadline) - getDaysUntil(b.deadline));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Capacity Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-semibold mb-2">
              <Sparkles className="w-3 h-3" />
              Adaptive Study Engine
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Smart &amp; Adaptive Study Planner
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Schedules around your real energy level—and rebalances gracefully if you fall behind.
            </p>
          </div>

          <button
            onClick={onGenerateSchedule}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-all shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Building Balanced Plan...' : 'Generate Adaptive Schedule'}
          </button>
        </div>

        {/* Daily Capacity Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
          {/* Study Hours Slider */}
          <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">
                Available Study Capacity Today
              </label>
              <span className="px-2.5 py-0.5 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold">
                {dailyCapacityHours} hrs ({dailyCapacityHours * 60} mins)
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={dailyCapacityHours}
              onChange={(e) => onChangeCapacity(Number(e.target.value))}
              className="w-full accent-violet-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>1h (Light)</span>
              <span>5h (Standard)</span>
              <span>10h (Max)</span>
            </div>
          </div>

          {/* Current Energy Toggle */}
          <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">Current Energy Level</span>
              <span className="text-[11px] font-medium text-slate-500">{energyProfile.label}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  id: 'Low',
                  icon: BatteryLow,
                  active: 'bg-rose-500 text-white border-rose-500 shadow-sm',
                  idle: 'bg-white text-slate-600 border-slate-200 hover:border-rose-300',
                },
                {
                  id: 'Medium',
                  icon: BatteryMedium,
                  active: 'bg-amber-500 text-white border-amber-500 shadow-sm',
                  idle: 'bg-white text-slate-600 border-slate-200 hover:border-amber-300',
                },
                {
                  id: 'High',
                  icon: Zap,
                  active: 'bg-emerald-500 text-white border-emerald-500 shadow-sm',
                  idle: 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300',
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const isActive = energyLevel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeEnergy(opt.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      isActive ? opt.active : opt.idle
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {opt.id}
                  </button>
                );
              })}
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

      {/* Main Two-Column Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Add Task Form */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
              Add Subject / Assignment / Exam
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Add your real coursework so Cognify can build a balanced daily plan
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                {subjects.length > 0 ? (
                  <>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    >
                      {subjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                      <option value="__custom__">+ Add New Subject...</option>
                    </select>
                    {subject === '__custom__' && (
                      <input
                        type="text"
                        value={customSubject}
                        onChange={(e) => setCustomSubject(e.target.value)}
                        placeholder="Enter subject name (e.g., Operating Systems)"
                        className="mt-2 w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                        required
                      />
                    )}
                  </>
                ) : (
                  <input
                    type="text"
                    value={customSubject}
                    onChange={(e) => {
                      setSubject('__custom__');
                      setCustomSubject(e.target.value);
                    }}
                    placeholder="e.g., DBMS, Calculus, Operating Systems"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    required
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., B-Tree Indexing Practice"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  >
                    <option value="Assignment">Assignment</option>
                    <option value="Exam">Exam</option>
                    <option value="Revision">Revision</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mins
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="240"
                    step="5"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-2 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-2 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Task to Queue
              </button>
            </form>
          </div>
        </div>

        {/* Right: Adaptive Schedule Timeline + Missed/Replan Action */}
        <div className="xl:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Today&apos;s Adaptive Study Plan
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatMinutesToHours(totalScheduledMinutes)} scheduled ({formatMinutesToHours(doneMinutes)} completed) • Cap: {dailyCapacityHours}h
                </p>
              </div>

              {/* Prominent Replan Button when Missed tasks exist (or anytime) */}
              <button
                onClick={onReplanDay}
                disabled={isGenerating || (missedBlocks.length === 0 && todaySchedule.length === 0)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  missedBlocks.length > 0
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm ring-4 ring-rose-100'
                    : 'bg-slate-100 text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                {missedBlocks.length > 0
                  ? `Adapt & Replan Remaining Day (${missedBlocks.length} missed)`
                  : 'Rebalance Remaining Day'}
              </button>
            </div>

            {/* AI / Heuristic Rationale Banner */}
            {lastScheduleMeta?.rationale && (
              <div className="mb-4 p-3.5 rounded-xl bg-violet-50/70 border border-violet-200/60 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                <p className="text-xs text-violet-900 leading-relaxed">
                  <span className="font-semibold">Plan Strategy: </span>
                  {lastScheduleMeta.rationale}
                </p>
              </div>
            )}

            {/* Reassurance Banner for Tasks Deferred to Tomorrow */}
            {deferredBanner && deferredBanner.length > 0 && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-2.5 animate-fade-in">
                <CalendarArrowUp className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900">
                  <p className="font-semibold">
                    Moved {deferredBanner.length} lower-priority task
                    {deferredBanner.length > 1 ? 's' : ''} to tomorrow to keep your day balanced:
                  </p>
                  <p className="text-emerald-700 mt-0.5">
                    {deferredBanner.map((t) => t.title).join(', ')}
                  </p>
                </div>
              </div>
            )}

            {/* Schedule Blocks */}
            {todaySchedule.length === 0 ? (
              <div className="py-12 px-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Clock className="w-8 h-8 text-violet-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">No study plan for today yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {tasks.some((t) => t.status === 'pending')
                    ? 'Click "Generate Adaptive Schedule" above to organize your tasks around your energy level.'
                    : 'Add your first assignment, exam, or revision task on the left, then generate your adaptive schedule.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {todaySchedule.map((block) => {
                  const isDone = block.status === 'done';
                  const isMissed = block.status === 'missed';
                  const subjectColor = getSubjectColor(block.subject, subjects);

                  return (
                    <div
                      key={block.id}
                      className={`rounded-xl border p-4 transition-all ${
                        isDone
                          ? 'bg-emerald-50/40 border-emerald-200/80'
                          : isMissed
                          ? 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-100'
                          : 'bg-white border-slate-200/80 hover:border-violet-200 shadow-sm'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className="w-1.5 self-stretch rounded-full shrink-0"
                            style={{ backgroundColor: isMissed ? '#F43F5E' : isDone ? '#10B981' : subjectColor }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-500">
                                {block.startTime} – {block.endTime}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                                {block.durationMinutes}m focus
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-50 text-violet-700">
                                <Coffee className="w-3 h-3" />
                                +{block.breakAfterMinutes}m break
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-600">
                                {block.energyTag}
                              </span>
                            </div>

                            <h3
                              className={`text-sm font-semibold mt-1.5 ${
                                isDone ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {block.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {block.subject} • {block.type} • {block.difficulty} difficulty
                            </p>
                          </div>
                        </div>

                        {/* Done / Missed / Focus Controls */}
                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          {!isDone && onStartFocusForTask && (
                            <button
                              type="button"
                              onClick={() => onStartFocusForTask(block.taskId)}
                              title="Start Focus Timer with this task"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-50 text-violet-700 hover:bg-violet-100 transition-colors"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              Focus
                            </button>
                          )}
                          <button
                            onClick={() =>
                              onMarkBlockStatus(block.id, isDone ? 'pending' : 'done')
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                              isDone
                                ? 'bg-emerald-500 text-white border-emerald-500'
                                : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {isDone ? 'Completed' : 'Done'}
                          </button>

                          <button
                            onClick={() =>
                              onMarkBlockStatus(block.id, isMissed ? 'pending' : 'missed')
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                              isMissed
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'
                            }`}
                          >
                            <AlertCircle className="w-3.5 h-3.5" />
                            {isMissed ? 'Marked Missed' : 'Missed'}
                          </button>
                        </div>
                      </div>

                      {isMissed && (
                        <div className="mt-3 pt-3 border-t border-rose-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 animate-fade-in">
                          <p className="text-xs font-medium text-rose-800">
                            Quick rescue: shift to tomorrow or split into a lighter 15m review.
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onRescueShiftTomorrow(block)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-rose-200 text-xs font-semibold transition-colors"
                            >
                              <CalendarArrowUp className="w-3.5 h-3.5 text-indigo-600" />
                              Shift to Tomorrow
                            </button>
                            <button
                              type="button"
                              onClick={() => onRescueSplitLight(block)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors"
                            >
                              <Scissors className="w-3.5 h-3.5" />
                              Split into 15m Light Review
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

          {/* All Tasks Backlog */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">Task Queue</h2>
                <p className="text-xs text-slate-500">
                  Manage assignments, exams, and revision items
                </p>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {['pending', 'completed', 'all'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setTaskFilter(f)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                      taskFilter === f
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {filteredTasks.length === 0 ? (
                <div className="py-8 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
                  <BookOpen className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600">
                    {tasks.length === 0
                      ? 'Your study queue is empty'
                      : `No ${taskFilter === 'all' ? '' : taskFilter} tasks found`}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {tasks.length === 0
                      ? 'Use the form on the left to add your first assignment, exam, or revision task.'
                      : 'Switch tabs above or add a new task.'}
                  </p>
                </div>
              ) : (
                filteredTasks.map((task) => {
                  const urgency = getUrgencyMeta(task.deadline);
                  const isCompleted = task.status === 'completed';

                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={() => onToggleTaskComplete(task.id)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                            isCompleted
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-300 bg-white hover:border-violet-500'
                          }`}
                          aria-label={`Toggle ${task.title}`}
                        >
                          {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold truncate ${
                              isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {task.subject} • {task.type} • {task.durationMinutes}m •{' '}
                            {task.priority} Priority
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!isCompleted && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${urgency.badgeClass}`}
                          >
                            {formatDatePretty(task.deadline)} ({urgency.label})
                          </span>
                        )}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
