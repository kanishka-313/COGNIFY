export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(offsetDays, baseISO = getTodayISO()) {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysUntil(deadlineISO) {
  const today = getTodayISO();
  const [ty, tm, td] = today.split('-').map(Number);
  const [dy, dm, dd] = deadlineISO.split('-').map(Number);
  const tDate = new Date(ty, tm - 1, td);
  const dDate = new Date(dy, dm - 1, dd);
  return Math.round((dDate - tDate) / (1000 * 60 * 60 * 24));
}

export function formatDatePretty(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDateToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDayShortName(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getUrgencyMeta(deadlineISO) {
  const days = getDaysUntil(deadlineISO);
  if (days < 0) {
    return {
      label: 'Overdue',
      badgeClass: 'bg-rose-50 text-rose-600 border-rose-200',
      dotClass: 'bg-rose-500',
      urgent: true,
      days,
    };
  }
  if (days === 0) {
    return {
      label: 'Due Today',
      badgeClass: 'bg-rose-50 text-rose-600 border-rose-200',
      dotClass: 'bg-rose-500',
      urgent: true,
      days,
    };
  }
  if (days === 1) {
    return {
      label: 'Due Tomorrow',
      badgeClass: 'bg-rose-50 text-rose-600 border-rose-200',
      dotClass: 'bg-rose-500',
      urgent: true,
      days,
    };
  }
  if (days <= 3) {
    return {
      label: `In ${days} Days`,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      dotClass: 'bg-amber-500',
      urgent: true,
      days,
    };
  }
  return {
    label: `In ${days} Days`,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    urgent: false,
    days,
  };
}

export function formatMinutesToHours(minutes) {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}

export function computeStudyStreak(tasks = [], focusSessions = []) {
  const activeDates = new Set();
  focusSessions.forEach((s) => {
    if (s.date) activeDates.add(s.date);
  });
  tasks.forEach((t) => {
    if (t.status === 'completed' && t.completedAt) {
      activeDates.add(t.completedAt);
    }
  });

  let streak = 0;
  const today = getTodayISO();
  let offset = activeDates.has(today) ? 0 : -1;

  while (true) {
    const checkDate = addDaysISO(offset, today);
    if (activeDates.has(checkDate)) {
      streak += 1;
      offset -= 1;
    } else {
      break;
    }
  }
  return streak;
}

