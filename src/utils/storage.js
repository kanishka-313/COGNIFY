import { addDaysISO, getTodayISO } from './dateUtils';

export const AUTH_USERS_KEY = 'cognify_auth_users_v1';
export const CURRENT_SESSION_KEY = 'cognify_current_session_v1';
export const USER_STORAGE_PREFIX = 'cognify_user_';

export const SUBJECT_COLORS = {
  'Data Structures & Algorithms': '#7C3AED',
  'Database Management Systems': '#6366F1',
  'Operating Systems': '#10B981',
  'Computer Networks': '#F59E0B',
  'Machine Learning': '#EC4899',
  'Software Engineering': '#0EA5E9',
};

const PALETTE_SWATCHES = ['#7C3AED', '#6366F1', '#10B981', '#F59E0B', '#EC4899', '#0EA5E9', '#8B5CF6'];

export function getSubjectColor(subjectName, subjectsList = []) {
  if (!subjectName) return '#7C3AED';
  if (SUBJECT_COLORS[subjectName]) return SUBJECT_COLORS[subjectName];
  const idx = subjectsList.indexOf(subjectName);
  if (idx >= 0) return PALETTE_SWATCHES[idx % PALETTE_SWATCHES.length];
  let hash = 0;
  for (let i = 0; i < subjectName.length; i += 1) {
    hash = subjectName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE_SWATCHES[Math.abs(hash) % PALETTE_SWATCHES.length];
}

export const MOOD_OPTIONS = [
  { value: 1, label: 'Overwhelmed', emoji: '😵‍💫', color: 'rose', desc: 'Too much at once' },
  { value: 2, label: 'Tired', emoji: '😴', color: 'amber', desc: 'Low battery today' },
  { value: 3, label: 'Neutral', emoji: '😐', color: 'slate', desc: 'Steady & calm' },
  { value: 4, label: 'Good', emoji: '🙂', color: 'emerald', desc: 'Clear & capable' },
  { value: 5, label: 'Energized', emoji: '⚡', color: 'violet', desc: 'Ready for deep work' },
];

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function getUserStorageKey(email) {
  return `${USER_STORAGE_PREFIX}${normalizeEmail(email)}`;
}

export function createEmptyUserState({ name = 'Student', email = '' } = {}) {
  const cleanName = name.trim() || 'Student';
  return {
    studentName: cleanName,
    email: normalizeEmail(email),
    major: '',
    subjects: [],
    onboardingCompleted: false,
    energyLevel: 'Medium',
    dailyCapacityHours: 4,
    tasks: [],
    todaySchedule: [],
    moodLogs: [],
    focusSessions: [],
    chatHistory: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        content: `Welcome to **COGNIFY**, ${cleanName}! I'm your calm study & wellbeing mentor. Once you add your first assignment or exam in the **Adaptive Planner** (or log a mood check-in), I'll tailor advice directly to your real workload and energy.`,
      },
    ],
    geminiApiKey: '',
    lastScheduleMeta: null,
  };
}

export function createSampleData() {
  const today = getTodayISO();

  const tasks = [
    {
      id: 'task-1',
      subject: 'Database Management Systems',
      title: 'Normalization & B+ Trees Exam Prep',
      type: 'Exam',
      deadline: addDaysISO(1),
      durationMinutes: 90,
      difficulty: 'High',
      priority: 'High',
      status: 'pending',
      createdAt: addDaysISO(-3),
    },
    {
      id: 'task-2',
      subject: 'Data Structures & Algorithms',
      title: 'Dynamic Programming Problem Set #4',
      type: 'Assignment',
      deadline: addDaysISO(2),
      durationMinutes: 70,
      difficulty: 'High',
      priority: 'High',
      status: 'pending',
      createdAt: addDaysISO(-2),
    },
    {
      id: 'task-3',
      subject: 'Operating Systems',
      title: 'Deadlocks & Banker’s Algorithm Review',
      type: 'Revision',
      deadline: addDaysISO(3),
      durationMinutes: 45,
      difficulty: 'Medium',
      priority: 'Medium',
      status: 'pending',
      createdAt: addDaysISO(-2),
    },
    {
      id: 'task-4',
      subject: 'Computer Networks',
      title: 'TCP Congestion Control Lab Report',
      type: 'Assignment',
      deadline: addDaysISO(4),
      durationMinutes: 60,
      difficulty: 'Medium',
      priority: 'Medium',
      status: 'pending',
      createdAt: addDaysISO(-1),
    },
    {
      id: 'task-5',
      subject: 'Machine Learning',
      title: 'Gradient Descent & Regularization Flashcards',
      type: 'Revision',
      deadline: addDaysISO(5),
      durationMinutes: 35,
      difficulty: 'Low',
      priority: 'Low',
      status: 'pending',
      createdAt: addDaysISO(-1),
    },
    {
      id: 'task-6',
      subject: 'Software Engineering',
      title: 'Agile Sprint Retrospective Summary',
      type: 'Assignment',
      deadline: addDaysISO(6),
      durationMinutes: 30,
      difficulty: 'Low',
      priority: 'Low',
      status: 'pending',
      createdAt: addDaysISO(-1),
    },
    {
      id: 'task-7',
      subject: 'Data Structures & Algorithms',
      title: 'Graph Traversal BFS/DFS Quiz Prep',
      type: 'Revision',
      deadline: today,
      durationMinutes: 40,
      difficulty: 'Medium',
      priority: 'High',
      status: 'completed',
      completedAt: today,
      createdAt: addDaysISO(-4),
    },
    {
      id: 'task-8',
      subject: 'Database Management Systems',
      title: 'SQL Joins & Subqueries Practice Sheet',
      type: 'Assignment',
      deadline: today,
      durationMinutes: 35,
      difficulty: 'Low',
      priority: 'Medium',
      status: 'completed',
      completedAt: today,
      createdAt: addDaysISO(-3),
    },
    {
      id: 'task-9',
      subject: 'Operating Systems',
      title: 'CPU Scheduling Lab Worksheet',
      type: 'Assignment',
      deadline: addDaysISO(-1),
      durationMinutes: 50,
      difficulty: 'Medium',
      priority: 'Medium',
      status: 'completed',
      completedAt: addDaysISO(-1),
      createdAt: addDaysISO(-5),
    },
    {
      id: 'task-10',
      subject: 'Computer Networks',
      title: 'OSI Model Layer Notes Cleanup',
      type: 'Revision',
      deadline: addDaysISO(-2),
      durationMinutes: 30,
      difficulty: 'Low',
      priority: 'Low',
      status: 'completed',
      completedAt: addDaysISO(-2),
      createdAt: addDaysISO(-6),
    },
  ];

  const todaySchedule = [
    {
      id: 'blk-1',
      taskId: 'task-7',
      title: 'Graph Traversal BFS/DFS Quiz Prep',
      subject: 'Data Structures & Algorithms',
      type: 'Revision',
      startTime: '09:00 AM',
      endTime: '09:35 AM',
      durationMinutes: 35,
      breakAfterMinutes: 10,
      difficulty: 'Medium',
      priority: 'High',
      status: 'done',
      energyTag: 'Balanced Core',
    },
    {
      id: 'blk-2',
      taskId: 'task-8',
      title: 'SQL Joins & Subqueries Practice Sheet',
      subject: 'Database Management Systems',
      type: 'Assignment',
      startTime: '09:45 AM',
      endTime: '10:20 AM',
      durationMinutes: 35,
      breakAfterMinutes: 10,
      difficulty: 'Low',
      priority: 'Medium',
      status: 'done',
      energyTag: 'Quick Win',
    },
    {
      id: 'blk-3',
      taskId: 'task-1',
      title: 'Normalization & B+ Trees Exam Prep (Part 1)',
      subject: 'Database Management Systems',
      type: 'Exam',
      startTime: '10:30 AM',
      endTime: '11:05 AM',
      durationMinutes: 35,
      breakAfterMinutes: 10,
      difficulty: 'High',
      priority: 'High',
      status: 'pending',
      energyTag: 'Priority Focus',
    },
    {
      id: 'blk-4',
      taskId: 'task-5',
      title: 'Gradient Descent & Regularization Flashcards',
      subject: 'Machine Learning',
      type: 'Revision',
      startTime: '11:15 AM',
      endTime: '11:50 AM',
      durationMinutes: 35,
      breakAfterMinutes: 10,
      difficulty: 'Low',
      priority: 'Low',
      status: 'pending',
      energyTag: 'Light Review',
    },
    {
      id: 'blk-5',
      taskId: 'task-2',
      title: 'Dynamic Programming Problem Set #4 (Part 1)',
      subject: 'Data Structures & Algorithms',
      type: 'Assignment',
      startTime: '12:00 PM',
      endTime: '12:35 PM',
      durationMinutes: 35,
      breakAfterMinutes: 10,
      difficulty: 'High',
      priority: 'High',
      status: 'pending',
      energyTag: 'Deep Problem Solving',
    },
    {
      id: 'blk-6',
      taskId: 'task-3',
      title: 'Deadlocks & Banker’s Algorithm Review',
      subject: 'Operating Systems',
      type: 'Revision',
      startTime: '12:45 PM',
      endTime: '01:20 PM',
      durationMinutes: 35,
      breakAfterMinutes: 10,
      difficulty: 'Medium',
      priority: 'Medium',
      status: 'pending',
      energyTag: 'Steady Review',
    },
  ];

  const moodLogs = [
    {
      id: 'mood-1',
      date: addDaysISO(-6),
      mood: 4,
      moodLabel: 'Good',
      energy: 'High',
      stress: 2,
      note: 'Great start to the week after finishing OS reading early.',
    },
    {
      id: 'mood-2',
      date: addDaysISO(-5),
      mood: 3,
      moodLabel: 'Neutral',
      energy: 'Medium',
      stress: 3,
      note: 'Long afternoon lecture, took a short walk before evening study.',
    },
    {
      id: 'mood-3',
      date: addDaysISO(-4),
      mood: 2,
      moodLabel: 'Tired',
      energy: 'Low',
      stress: 4,
      note: 'Slept late debugging lab code; switched to lighter flashcard review.',
    },
    {
      id: 'mood-4',
      date: addDaysISO(-3),
      mood: 4,
      moodLabel: 'Good',
      energy: 'Medium',
      stress: 2,
      note: 'Caught up on rest. Pomodoro blocks felt really manageable.',
    },
    {
      id: 'mood-5',
      date: addDaysISO(-2),
      mood: 5,
      moodLabel: 'Energized',
      energy: 'High',
      stress: 2,
      note: 'Nailed the graph algorithms practice quiz!',
    },
    {
      id: 'mood-6',
      date: addDaysISO(-1),
      mood: 3,
      moodLabel: 'Neutral',
      energy: 'Medium',
      stress: 3,
      note: 'DBMS exam is coming up—staying steady with structured blocks.',
    },
    {
      id: 'mood-7',
      date: today,
      mood: 4,
      moodLabel: 'Good',
      energy: 'Medium',
      stress: 3,
      note: 'Cleared morning SQL & Graph prep; pacing myself for B+ Trees.',
    },
  ];

  const focusSessions = [
    {
      id: 'fs-1',
      taskId: 'task-10',
      taskTitle: 'OSI Model Layer Notes Cleanup',
      subject: 'Computer Networks',
      durationMinutes: 25,
      date: addDaysISO(-5),
      completedAt: `${addDaysISO(-5)}T15:30:00`,
    },
    {
      id: 'fs-1b',
      taskId: 'task-10',
      taskTitle: 'Algorithm Complexity Quick Review',
      subject: 'Data Structures & Algorithms',
      durationMinutes: 25,
      date: addDaysISO(-4),
      completedAt: `${addDaysISO(-4)}T17:15:00`,
    },
    {
      id: 'fs-2',
      taskId: 'task-9',
      taskTitle: 'CPU Scheduling Lab Worksheet',
      subject: 'Operating Systems',
      durationMinutes: 25,
      date: addDaysISO(-3),
      completedAt: `${addDaysISO(-3)}T11:20:00`,
    },
    {
      id: 'fs-3',
      taskId: 'task-9',
      taskTitle: 'CPU Scheduling Lab Worksheet',
      subject: 'Operating Systems',
      durationMinutes: 25,
      date: addDaysISO(-2),
      completedAt: `${addDaysISO(-2)}T16:10:00`,
    },
    {
      id: 'fs-4',
      taskId: 'task-2',
      taskTitle: 'Dynamic Programming Problem Set #4',
      subject: 'Data Structures & Algorithms',
      durationMinutes: 25,
      date: addDaysISO(-1),
      completedAt: `${addDaysISO(-1)}T14:00:00`,
    },
    {
      id: 'fs-5',
      taskId: 'task-7',
      taskTitle: 'Graph Traversal BFS/DFS Quiz Prep',
      subject: 'Data Structures & Algorithms',
      durationMinutes: 25,
      date: today,
      completedAt: `${today}T09:30:00`,
    },
    {
      id: 'fs-6',
      taskId: 'task-8',
      taskTitle: 'SQL Joins & Subqueries Practice Sheet',
      subject: 'Database Management Systems',
      durationMinutes: 25,
      date: today,
      completedAt: `${today}T10:15:00`,
    },
  ];

  const chatHistory = [
    {
      id: 'msg-1',
      role: 'assistant',
      timestamp: new Date().toISOString(),
      content:
        "Hi! I'm **Cognify**, your calm study & wellbeing mentor. I see your **DBMS Exam Prep** is coming up tomorrow and you're at **Medium energy** today. Whenever you're ready, ask me to break down a tough topic, plan a low-stress study sprint, or help you reset if things feel heavy.",
    },
  ];

  return {
    studentName: 'Demo Student',
    email: 'demo@cognify.app',
    major: 'B.Tech Computer Science',
    subjects: Object.keys(SUBJECT_COLORS),
    onboardingCompleted: true,
    energyLevel: 'Medium',
    dailyCapacityHours: 4,
    tasks,
    todaySchedule,
    moodLogs,
    focusSessions,
    chatHistory,
    geminiApiKey: '',
    lastScheduleMeta: {
      energyLevel: 'Medium',
      capacityHours: 4,
      rationale:
        'Balanced 35-minute core blocks with 10-minute recovery breaks, pairing your upcoming DBMS exam prep with lighter ML review.',
      generatedAt: new Date().toISOString(),
    },
  };
}

function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

export function getCurrentSession() {
  try {
    const raw = localStorage.getItem(CURRENT_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(CURRENT_SESSION_KEY);
    } else {
      localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadUserState(session) {
  if (!session || !session.email) return null;
  const key = getUserStorageKey(session.email);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const fresh = session.isDemo
        ? createSampleData()
        : createEmptyUserState({ name: session.name || 'Student', email: session.email });
      localStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const base = session.isDemo
      ? createSampleData()
      : createEmptyUserState({ name: session.name || 'Student', email: session.email });
    return {
      ...base,
      ...parsed,
    };
  } catch {
    return session.isDemo
      ? createSampleData()
      : createEmptyUserState({ name: session.name || 'Student', email: session.email });
  }
}

export function saveUserState(session, state) {
  if (!session || !session.email || !state) return;
  try {
    localStorage.setItem(getUserStorageKey(session.email), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function signUpUser({ name, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = String(password || '');

  if (cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (cleanPassword.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters long.' };
  }

  const users = getRegisteredUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Try signing in.' };
  }

  users.push({
    email: cleanEmail,
    name: cleanName,
    password: cleanPassword,
    createdAt: new Date().toISOString(),
  });
  saveRegisteredUsers(users);

  const session = { email: cleanEmail, name: cleanName, isDemo: false };
  const initialState = createEmptyUserState({ name: cleanName, email: cleanEmail });
  saveUserState(session, initialState);
  saveSession(session);

  return { ok: true, session, state: initialState };
}

export function signInUser({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    return { ok: false, error: 'Please enter both your email and password.' };
  }

  const users = getRegisteredUsers();
  const found = users.find((u) => u.email === cleanEmail);
  if (!found) {
    return { ok: false, error: 'No account found for this email. Create an account first.' };
  }
  if (found.password !== cleanPassword) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const session = { email: cleanEmail, name: found.name, isDemo: false };
  const state = loadUserState(session);
  saveSession(session);

  return { ok: true, session, state };
}

export function enterDemoMode() {
  const session = { email: 'demo@cognify.app', name: 'Demo Student', isDemo: true };
  const state = loadUserState(session);
  saveSession(session);
  return { session, state };
}

export function logoutUser() {
  saveSession(null);
}

export function resetAccountData(session, currentState) {
  if (!session) return null;
  if (session.isDemo) {
    const freshDemo = createSampleData();
    saveUserState(session, freshDemo);
    return freshDemo;
  }

  const freshUser = {
    ...createEmptyUserState({
      name: currentState?.studentName || session.name || 'Student',
      email: session.email,
    }),
    major: currentState?.major || '',
    subjects: currentState?.subjects || [],
    dailyCapacityHours: currentState?.dailyCapacityHours || 4,
    geminiApiKey: currentState?.geminiApiKey || '',
    onboardingCompleted: true,
  };
  saveUserState(session, freshUser);
  return freshUser;
}
