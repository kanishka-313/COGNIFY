import React from 'react';
import { AlarmClock, ArrowRight, CalendarClock } from 'lucide-react';
import { formatDatePretty, getDaysUntil } from '../utils/dateUtils';

export default function ExamCountdownStrip({ tasks, onActionClick, actionLabel = 'Start Focus' }) {
  const upcoming = tasks
    .filter((t) => t.status === 'pending')
    .sort((a, b) => {
      // Prefer exams on tie or urgent deadlines
      const dayDiff = getDaysUntil(a.deadline) - getDaysUntil(b.deadline);
      if (dayDiff !== 0) return dayDiff;
      if (a.type === 'Exam' && b.type !== 'Exam') return -1;
      if (b.type === 'Exam' && a.type !== 'Exam') return 1;
      return 0;
    });

  if (upcoming.length === 0) return null;

  const nearestExam = upcoming.find((t) => t.type === 'Exam') || upcoming[0];
  const secondaryItem = upcoming.find((t) => t.id !== nearestExam.id) || null;
  const daysLeft = getDaysUntil(nearestExam.deadline);

  const countdownText =
    daysLeft < 0
      ? 'overdue'
      : daysLeft === 0
      ? 'today'
      : daysLeft === 1
      ? 'in 1 day'
      : `in ${daysLeft} days`;

  const urgentTone =
    daysLeft <= 1
      ? 'bg-rose-50/90 border-rose-200 text-rose-900'
      : daysLeft <= 3
      ? 'bg-amber-50/90 border-amber-200 text-amber-900'
      : 'bg-violet-50/80 border-violet-200 text-violet-900';

  const pillTone =
    daysLeft <= 1
      ? 'bg-rose-600 text-white'
      : daysLeft <= 3
      ? 'bg-amber-500 text-white'
      : 'bg-violet-600 text-white';

  return (
    <div
      className={`rounded-2xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${urgentTone}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${pillTone}`}
        >
          <AlarmClock className="w-4 h-4" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
              {nearestExam.type === 'Exam' ? 'Exam Countdown' : 'Nearest Deadline'}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${pillTone}`}>
              {nearestExam.subject.split(' ')[0]} {nearestExam.type} {countdownText}
            </span>
          </div>
          <p className="text-sm font-semibold truncate mt-0.5">
            {nearestExam.title}{' '}
            <span className="font-normal text-xs opacity-75">
              ({formatDatePretty(nearestExam.deadline)})
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {secondaryItem && (
          <div className="hidden xl:flex items-center gap-1.5 text-xs opacity-80 pr-2 border-r border-current/15">
            <CalendarClock className="w-3.5 h-3.5" />
            <span className="truncate max-w-[200px]">
              Next: {secondaryItem.title} ({getDaysUntil(secondaryItem.deadline)}d)
            </span>
          </div>
        )}
        {onActionClick && (
          <button
            onClick={() => onActionClick(nearestExam)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-semibold border border-black/10 shadow-sm transition-colors"
          >
            {actionLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
