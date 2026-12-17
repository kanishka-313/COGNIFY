import React, { useEffect, useState, useCallback } from 'react';
import { BrainCircuit, Settings, BarChart3, LogOut } from 'lucide-react';
import AuthScreen from './components/AuthScreen';
import OnboardingWizard from './components/OnboardingWizard';
import Sidebar from './components/Sidebar';
import MobileBottomNav from './components/MobileBottomNav';
import Dashboard from './components/Dashboard';
import AdaptivePlanner from './components/AdaptivePlanner';
import MoodTracker from './components/MoodTracker';
import AIAssistant from './components/AIAssistant';
import FocusTimer from './components/FocusTimer';
import Analytics from './components/Analytics';
import ToastContainer from './components/ToastContainer';
import SettingsModal from './components/SettingsModal';
import {
  enterDemoMode,
  getCurrentSession,
  loadUserState,
  logoutUser,
  resetAccountData,
  saveUserState,
  signInUser,
  signUpUser,
} from './utils/storage';
import { addDaysISO, getTodayISO } from './utils/dateUtils';
import { generateAdaptiveSchedule, replanRemainingDay } from './utils/adaptiveScheduler';
import { generateMentorReply, getEffectiveGeminiKey } from './utils/aiMentor';

export default function App() {
  const [session, setSession] = useState(() => getCurrentSession());
  const [appState, setAppState] = useState(() => {
    const initialSession = getCurrentSession();
    return initialSession ? loadUserState(initialSession) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [isGeneratingSchedule, setIsGeneratingSchedule] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [deferredBanner, setDeferredBanner] = useState([]);
  const [preselectedFocusTaskId, setPreselectedFocusTaskId] = useState('');

  useEffect(() => {
    if (session && appState) {
      saveUserState(session, appState);
    }
  }, [session, appState]);

  const addToast = useCallback((message, type = 'info', title = '') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth Handlers
  const handleSignUp = ({ name, email, password }) => {
    const res = signUpUser({ name, email, password });
    if (!res.ok) return res;
    setSession(res.session);
    setAppState(res.state);
    setActiveTab('dashboard');
    setDeferredBanner([]);
    setPreselectedFocusTaskId('');
    return { ok: true };
  };

  const handleSignIn = ({ email, password }) => {
    const res = signInUser({ email, password });
    if (!res.ok) return res;
    setSession(res.session);
    setAppState(res.state);
    setActiveTab('dashboard');
    setDeferredBanner([]);
    setPreselectedFocusTaskId('');
    addToast(`Welcome back, ${res.state.studentName}!`, 'success', 'Signed In');
    return { ok: true };
  };

  const handleEnterDemo = () => {
    const { session: demoSession, state: demoState } = enterDemoMode();
    setSession(demoSession);
    setAppState(demoState);
    setActiveTab('dashboard');
    setDeferredBanner([]);
    setPreselectedFocusTaskId('');
    addToast(
      'Loaded demo workspace with sample CS/IT courses and weekly logs.',
      'info',
      'Demo Mode Active'
    );
  };

  const handleLogout = () => {
    logoutUser();
    setSession(null);
    setAppState(null);
    setActiveTab('dashboard');
    setDeferredBanner([]);
    setPreselectedFocusTaskId('');
    addToast('You have been logged out safely.', 'info', 'Logged Out');
  };

  // Onboarding Completion
  const handleCompleteOnboarding = ({ studentName, major, dailyCapacityHours, subjects }) => {
    setAppState((prev) => ({
      ...prev,
      studentName,
      major,
      dailyCapacityHours,
      subjects,
      onboardingCompleted: true,
      chatHistory: [
        {
          id: `msg-welcome-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
          content: `Welcome to **COGNIFY**, ${studentName}! Your workspace is set for **${dailyCapacityHours}h/day**${
            subjects.length > 0 ? ` across **${subjects.join(', ')}**` : ''
          }. Add your first assignment or exam in the **Adaptive Planner**, or ask me anything anytime.`,
        },
      ],
    }));
    addToast(`Your personalized workspace is ready, ${studentName}!`, 'success', 'Setup Complete');
  };

  // App Action Handlers
  const handleUpdateStudentName = (nextName) => {
    const cleaned = nextName.trim() || 'Student';
    setAppState((prev) => ({
      ...prev,
      studentName: cleaned,
    }));
    addToast(`Welcome updated for ${cleaned}.`, 'success', 'Profile Updated');
  };

  const handleChangeEnergy = (nextEnergy) => {
    setAppState((prev) => ({
      ...prev,
      energyLevel: nextEnergy,
    }));
    addToast(`Energy level updated to ${nextEnergy}.`, 'info', 'Energy Updated');
  };

  const handleChangeCapacity = (hours) => {
    setAppState((prev) => ({
      ...prev,
      dailyCapacityHours: hours,
    }));
  };

  const handleAddTask = (newTask) => {
    const taskObj = {
      id: `task-${Date.now()}`,
      ...newTask,
      status: 'pending',
      createdAt: getTodayISO(),
    };
    setAppState((prev) => {
      const existingSubjects = prev.subjects || [];
      const hasSubject = existingSubjects.some(
        (s) => s.toLowerCase() === newTask.subject.toLowerCase()
      );
      return {
        ...prev,
        subjects: hasSubject ? existingSubjects : [...existingSubjects, newTask.subject],
        tasks: [taskObj, ...prev.tasks],
      };
    });
    addToast(`Added "${newTask.title}" to your study queue.`, 'success', 'Task Added');
  };

  const handleDeleteTask = (taskId) => {
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
      todaySchedule: prev.todaySchedule.filter((b) => b.taskId !== taskId),
    }));
    addToast('Task removed from your queue.', 'info');
  };

  const handleToggleTaskComplete = (taskId) => {
    const today = getTodayISO();
    setAppState((prev) => {
      const updatedTasks = prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus = t.status === 'completed' ? 'pending' : 'completed';
        return {
          ...t,
          status: nextStatus,
          completedAt: nextStatus === 'completed' ? today : undefined,
        };
      });

      const targetTask = updatedTasks.find((t) => t.id === taskId);
      const updatedSchedule = prev.todaySchedule.map((b) =>
        b.taskId === taskId
          ? { ...b, status: targetTask?.status === 'completed' ? 'done' : 'pending' }
          : b
      );

      return {
        ...prev,
        tasks: updatedTasks,
        todaySchedule: updatedSchedule,
      };
    });
  };

  const handleToggleScheduleBlock = (blockId) => {
    const today = getTodayISO();
    setAppState((prev) => {
      const targetBlock = prev.todaySchedule.find((b) => b.id === blockId);
      if (!targetBlock) return prev;
      const nextStatus = targetBlock.status === 'done' ? 'pending' : 'done';

      const updatedSchedule = prev.todaySchedule.map((b) =>
        b.id === blockId ? { ...b, status: nextStatus } : b
      );

      const taskBlocks = updatedSchedule.filter((b) => b.taskId === targetBlock.taskId);
      const allDoneForTask = taskBlocks.length > 0 && taskBlocks.every((b) => b.status === 'done');

      const updatedTasks = prev.tasks.map((t) => {
        if (t.id !== targetBlock.taskId) return t;
        if (allDoneForTask) {
          return { ...t, status: 'completed', completedAt: today };
        }
        if (nextStatus === 'pending' && t.status === 'completed') {
          return { ...t, status: 'pending', completedAt: undefined };
        }
        return t;
      });

      return {
        ...prev,
        todaySchedule: updatedSchedule,
        tasks: updatedTasks,
      };
    });
  };

  const handleMarkBlockStatus = (blockId, status) => {
    const today = getTodayISO();
    setAppState((prev) => {
      const targetBlock = prev.todaySchedule.find((b) => b.id === blockId);
      if (!targetBlock) return prev;

      const updatedSchedule = prev.todaySchedule.map((b) =>
        b.id === blockId ? { ...b, status } : b
      );

      const taskBlocks = updatedSchedule.filter((b) => b.taskId === targetBlock.taskId);
      const allDoneForTask = taskBlocks.length > 0 && taskBlocks.every((b) => b.status === 'done');

      const updatedTasks = prev.tasks.map((t) => {
        if (t.id !== targetBlock.taskId) return t;
        if (allDoneForTask) {
          return { ...t, status: 'completed', completedAt: today };
        }
        if (status !== 'done' && t.status === 'completed') {
          return { ...t, status: 'pending', completedAt: undefined };
        }
        return t;
      });

      return {
        ...prev,
        todaySchedule: updatedSchedule,
        tasks: updatedTasks,
      };
    });

    if (status === 'missed') {
      addToast(
        'No guilt—pick "Shift to Tomorrow" or "15m Light Review" right on the card.',
        'warning',
        'Rescue Options Ready'
      );
    }
  };

  const handleRescueShiftTomorrow = (block) => {
    const tomorrowISO = addDaysISO(1);
    setAppState((prev) => ({
      ...prev,
      todaySchedule: prev.todaySchedule.filter((b) => b.id !== block.id),
      tasks: prev.tasks.map((t) =>
        t.id === block.taskId && t.deadline <= getTodayISO()
          ? { ...t, deadline: tomorrowISO }
          : t
      ),
    }));

    addToast(
      `Shifted "${block.title}" to tomorrow to protect your balance today.`,
      'success',
      'Shifted to Tomorrow'
    );
  };

  const handleRescueSplitLight = (block) => {
    setAppState((prev) => ({
      ...prev,
      todaySchedule: prev.todaySchedule.map((b) =>
        b.id === block.id
          ? {
              ...b,
              title: b.title.includes('(15m Light)') ? b.title : `${b.title} (15m Light)`,
              durationMinutes: 15,
              breakAfterMinutes: 10,
              energyTag: 'Light Rescue (15m)',
              status: 'pending',
            }
          : b
      ),
    }));

    addToast(
      `Converted "${block.title}" into a bite-sized 15m light revision block.`,
      'success',
      'Light Review Ready'
    );
  };

  const handleStartFocusForTask = (taskId) => {
    if (taskId) {
      setPreselectedFocusTaskId(taskId);
    }
    setActiveTab('timer');
  };

  const handleGenerateSchedule = async (overrideEnergy = null) => {
    const pendingTasks = appState.tasks.filter((t) => t.status === 'pending');
    if (pendingTasks.length === 0) {
      addToast(
        'Add at least one assignment, exam, or revision task first to build your schedule.',
        'info',
        'No Pending Tasks'
      );
      return;
    }

    const targetEnergy = overrideEnergy || appState.energyLevel;
    setIsGeneratingSchedule(true);
    try {
      const result = await generateAdaptiveSchedule({
        tasks: appState.tasks,
        capacityHours: appState.dailyCapacityHours,
        energyLevel: targetEnergy,
        geminiApiKey: appState.geminiApiKey,
      });

      setDeferredBanner(result.deferredTasks);
      setAppState((prev) => ({
        ...prev,
        todaySchedule: result.schedule,
        lastScheduleMeta: {
          energyLevel: targetEnergy,
          capacityHours: prev.dailyCapacityHours,
          rationale: result.rationale,
          generatedAt: new Date().toISOString(),
        },
      }));

      addToast(
        result.usedGemini
          ? 'Gemini AI built a fresh schedule matched to your energy!'
          : `Generated ${result.schedule.length} balanced blocks for ${targetEnergy} energy.`,
        'success',
        'Schedule Generated'
      );
    } finally {
      setIsGeneratingSchedule(false);
    }
  };

  const handleReplanDay = async () => {
    setIsGeneratingSchedule(true);
    try {
      const result = await replanRemainingDay({
        currentSchedule: appState.todaySchedule,
        tasks: appState.tasks,
        capacityHours: appState.dailyCapacityHours,
        energyLevel: appState.energyLevel,
        geminiApiKey: appState.geminiApiKey,
      });

      const deferredIds = new Set(result.deferredTasks.map((t) => t.id));
      const tomorrowISO = addDaysISO(1);

      setDeferredBanner(result.deferredTasks);

      setAppState((prev) => ({
        ...prev,
        todaySchedule: result.schedule,
        tasks: prev.tasks.map((t) =>
          deferredIds.has(t.id) && t.deadline <= getTodayISO()
            ? { ...t, deadline: tomorrowISO }
            : t
        ),
        lastScheduleMeta: {
          energyLevel: prev.energyLevel,
          capacityHours: prev.dailyCapacityHours,
          rationale: result.rationale,
          generatedAt: new Date().toISOString(),
        },
      }));

      if (result.deferredTasks.length > 0) {
        addToast(
          `Moved ${result.deferredTasks.length} low-priority task${
            result.deferredTasks.length > 1 ? 's' : ''
          } to tomorrow to keep your day balanced.`,
          'success',
          'Schedule Rebalanced'
        );
      } else {
        addToast(
          'Reorganized your remaining day cleanly within your daily capacity.',
          'success',
          'Schedule Rebalanced'
        );
      }
    } finally {
      setIsGeneratingSchedule(false);
    }
  };

  const handleQuickReplanFromDashboard = async () => {
    setActiveTab('planner');
    await handleReplanDay();
  };

  const handleApplyInsightToPlanner = async () => {
    setActiveTab('planner');
    await handleGenerateSchedule(appState.energyLevel);
  };

  const handleSaveMoodCheckIn = ({ mood, moodLabel, energy, stress, note }) => {
    const today = getTodayISO();
    const newEntry = {
      id: `mood-${Date.now()}`,
      date: today,
      mood,
      moodLabel,
      energy,
      stress,
      note,
    };

    setAppState((prev) => {
      const filtered = prev.moodLogs.filter((m) => m.date !== today);
      return {
        ...prev,
        energyLevel: energy,
        moodLogs: [...filtered, newEntry],
      };
    });

    addToast(
      `Check-in saved! Dashboard energy synced to ${energy}.`,
      'success',
      'Mood & Energy Logged'
    );
  };

  const handleCompleteFocusSession = ({ taskId, taskTitle, subject, durationMinutes }) => {
    const today = getTodayISO();
    const session = {
      id: `fs-${Date.now()}`,
      taskId,
      taskTitle,
      subject,
      durationMinutes,
      date: today,
      completedAt: new Date().toISOString(),
    };

    setAppState((prev) => ({
      ...prev,
      focusSessions: [...prev.focusSessions, session],
    }));

    addToast(
      `Great focus on "${taskTitle}"! +${durationMinutes}m added to your progress.`,
      'success',
      'Focus Session Complete!'
    );
  };

  const handleSendChatMessage = async (text) => {
    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user',
      timestamp: new Date().toISOString(),
      content: text,
    };

    setAppState((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, userMsg],
    }));
    setIsAiTyping(true);

    try {
      const reply = await generateMentorReply({
        userMessage: text,
        chatHistory: appState.chatHistory,
        studentName: appState.studentName,
        major: appState.major,
        subjects: appState.subjects,
        tasks: appState.tasks,
        moodLogs: appState.moodLogs,
        energyLevel: appState.energyLevel,
        focusSessions: appState.focusSessions,
        schedule: appState.todaySchedule,
        geminiApiKey: appState.geminiApiKey,
      });

      const assistantMsg = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        content: reply.text,
        isError: Boolean(reply.isError),
        needsApiKey: Boolean(reply.needsApiKey),
      };

      setAppState((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, assistantMsg],
      }));
    } finally {
      setIsAiTyping(false);
    }
  };

  const handleClearChat = () => {
    setAppState((prev) => ({
      ...prev,
      chatHistory: [
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
          content:
            "Fresh start! I'm **Cognify**, your study & wellbeing mentor. Ask me anything about your upcoming tasks, exam prep, or pacing your day.",
        },
      ],
    }));
    addToast('Started a fresh mentor conversation.', 'info');
  };

  const handleSaveSettings = ({ studentName, major, geminiApiKey }) => {
    setAppState((prev) => ({
      ...prev,
      studentName,
      major,
      geminiApiKey,
    }));
    addToast('Account preferences saved.', 'success', 'Settings Updated');
  };

  const handleResetAccountData = () => {
    const fresh = resetAccountData(session, appState);
    setAppState(fresh);
    setDeferredBanner([]);
    setPreselectedFocusTaskId('');
    addToast(
      session?.isDemo
        ? 'Restored realistic sample CS/IT student data.'
        : 'Cleared your tasks, schedule, mood logs, and focus history to start fresh.',
      'info',
      session?.isDemo ? 'Demo Data Reset' : 'Account Reset'
    );
  };

  // Gate 1: Auth Screen when not logged in
  if (!session || !appState) {
    return (
      <>
        <AuthScreen
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onEnterDemo={handleEnterDemo}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Gate 2: 2-Step Onboarding Wizard for newly registered accounts
  if (!appState.onboardingCompleted) {
    return (
      <>
        <OnboardingWizard
          initialName={appState.studentName}
          initialMajor={appState.major}
          initialCapacity={appState.dailyCapacityHours}
          onComplete={handleCompleteOnboarding}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const missedCount = appState.todaySchedule.filter((b) => b.status === 'missed').length;
  const pendingCount = appState.tasks.filter((t) => t.status === 'pending').length;
  const hasEffectiveApiKey = Boolean(getEffectiveGeminiKey(appState.geminiApiKey));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={false}
        onCloseMobile={() => {}}
        studentName={appState.studentName}
        userEmail={session.email}
        isDemo={Boolean(session.isDemo)}
        energyLevel={appState.energyLevel}
        missedCount={missedCount}
        hasApiKey={hasEffectiveApiKey}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Native-Style Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-sm">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <div>
              <span className="font-display font-bold text-base text-slate-900 block leading-none">
                COGNIFY
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {session.isDemo ? 'Demo • ' : ''}
                {appState.energyLevel} Energy
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              aria-label="Open analytics"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Stats</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
              aria-label="Open settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50"
              aria-label="Log out"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              studentName={appState.studentName}
              major={appState.major}
              subjects={appState.subjects}
              onUpdateStudentName={handleUpdateStudentName}
              energyLevel={appState.energyLevel}
              onChangeEnergy={handleChangeEnergy}
              tasks={appState.tasks}
              todaySchedule={appState.todaySchedule}
              moodLogs={appState.moodLogs}
              focusSessions={appState.focusSessions}
              onToggleScheduleBlock={handleToggleScheduleBlock}
              onMarkBlockStatus={handleMarkBlockStatus}
              onRescueShiftTomorrow={handleRescueShiftTomorrow}
              onRescueSplitLight={handleRescueSplitLight}
              onStartFocusForTask={handleStartFocusForTask}
              onNavigate={setActiveTab}
              onQuickReplan={handleQuickReplanFromDashboard}
            />
          )}

          {activeTab === 'planner' && (
            <AdaptivePlanner
              tasks={appState.tasks}
              subjects={appState.subjects}
              todaySchedule={appState.todaySchedule}
              energyLevel={appState.energyLevel}
              dailyCapacityHours={appState.dailyCapacityHours}
              lastScheduleMeta={appState.lastScheduleMeta}
              onChangeEnergy={handleChangeEnergy}
              onChangeCapacity={handleChangeCapacity}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onToggleTaskComplete={handleToggleTaskComplete}
              onGenerateSchedule={() => handleGenerateSchedule()}
              onMarkBlockStatus={handleMarkBlockStatus}
              onReplanDay={handleReplanDay}
              onRescueShiftTomorrow={handleRescueShiftTomorrow}
              onRescueSplitLight={handleRescueSplitLight}
              onStartFocusForTask={handleStartFocusForTask}
              isGenerating={isGeneratingSchedule}
              deferredBanner={deferredBanner}
            />
          )}

          {activeTab === 'mood' && (
            <MoodTracker
              energyLevel={appState.energyLevel}
              moodLogs={appState.moodLogs}
              onSaveCheckIn={handleSaveMoodCheckIn}
              onApplyInsightToPlanner={handleApplyInsightToPlanner}
            />
          )}

          {activeTab === 'assistant' && (
            <AIAssistant
              chatHistory={appState.chatHistory}
              onSendMessage={handleSendChatMessage}
              onClearChat={handleClearChat}
              isTyping={isAiTyping}
              hasApiKey={hasEffectiveApiKey}
              onOpenSettings={() => setSettingsOpen(true)}
              energyLevel={appState.energyLevel}
              pendingCount={pendingCount}
            />
          )}

          {activeTab === 'timer' && (
            <FocusTimer
              tasks={appState.tasks}
              focusSessions={appState.focusSessions}
              preselectedTaskId={preselectedFocusTaskId}
              onCompleteFocusSession={handleCompleteFocusSession}
            />
          )}

          {activeTab === 'analytics' && (
            <Analytics
              tasks={appState.tasks}
              moodLogs={appState.moodLogs}
              focusSessions={appState.focusSessions}
              subjects={appState.subjects}
            />
          )}
        </main>
      </div>

      {/* Native Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        missedCount={missedCount}
      />

      {/* Settings Modal & Toasts */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        studentName={appState.studentName}
        major={appState.major}
        userEmail={session.email}
        isDemo={Boolean(session.isDemo)}
        geminiApiKey={appState.geminiApiKey}
        onSaveSettings={handleSaveSettings}
        onResetData={handleResetAccountData}
        onLogout={handleLogout}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
