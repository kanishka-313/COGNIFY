import React, { useState } from 'react';
import {
  BatteryLow,
  BatteryMedium,
  Zap,
  Heart,
  Sparkles,
  Check,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { MOOD_OPTIONS } from '../utils/storage';
import { formatDatePretty } from '../utils/dateUtils';

const STRESS_LABELS = {
  1: '1 — Very Calm',
  2: '2 — Relaxed',
  3: '3 — Manageable',
  4: '4 — Feeling Tense',
  5: '5 — High Stress',
};

function getMoodStudyInsight({ energy, stress, mood }) {
  if (energy === 'Low' && stress >= 4) {
    return {
      title: 'Gentle Recovery Pacing Recommended',
      tip: 'Switching your planner to light 20-min review blocks + 10-min breaks. Pick just one low-friction task tonight and protect your sleep.',
      tone: 'bg-rose-50/90 border-rose-200 text-rose-900',
      iconBg: 'bg-rose-100 text-rose-600',
      cta: 'Apply Light Mode in Planner',
    };
  }
  if (energy === 'Low') {
    return {
      title: 'Low-Battery Momentum Strategy',
      tip: 'Stick to 25-min bite-sized flashcards or note summaries with 15-min recovery breaks—consistency beats intensity today.',
      tone: 'bg-amber-50/90 border-amber-200 text-amber-900',
      iconBg: 'bg-amber-100 text-amber-600',
      cta: 'Plan 25m Light Blocks',
    };
  }
  if (stress >= 4) {
    return {
      title: 'Calm Stress-Buffer Mode',
      tip: 'High stress narrows focus—break your nearest deadline into 25-min bounded Pomodoro sprints and defer any low-priority task to tomorrow.',
      tone: 'bg-violet-50/90 border-violet-200 text-violet-900',
      iconBg: 'bg-violet-100 text-violet-600',
      cta: 'Rebalance Schedule',
    };
  }
  if (energy === 'High' && mood >= 4) {
    return {
      title: 'Peak Deep-Work Window',
      tip: 'Your mood and energy are aligned! Tackle your hardest exam prep or problem set first in 50-min deep-work blocks.',
      tone: 'bg-emerald-50/90 border-emerald-200 text-emerald-900',
      iconBg: 'bg-emerald-100 text-emerald-600',
      cta: 'Launch 50m Deep Work',
    };
  }
  return {
    title: 'Balanced Flow Pacing',
    tip: 'Pair 35-min core study blocks with 10-min stretch breaks to keep steady focus without mental fatigue.',
    tone: 'bg-indigo-50/90 border-indigo-200 text-indigo-900',
    iconBg: 'bg-indigo-100 text-indigo-600',
    cta: 'Open Adaptive Planner',
  };
}

export default function MoodTracker({
  energyLevel,
  moodLogs,
  onSaveCheckIn,
  onApplyInsightToPlanner,
}) {
  const latest = moodLogs[moodLogs.length - 1];

  const [selectedMood, setSelectedMood] = useState(latest?.mood || 4);
  const [selectedEnergy, setSelectedEnergy] = useState(energyLevel || 'Medium');
  const [stress, setStress] = useState(latest?.stress || 3);
  const [note, setNote] = useState('');
  const [savedInsight, setSavedInsight] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const moodMeta = MOOD_OPTIONS.find((m) => m.value === selectedMood) || MOOD_OPTIONS[3];
    onSaveCheckIn({
      mood: selectedMood,
      moodLabel: moodMeta.label,
      energy: selectedEnergy,
      stress: Number(stress),
      note: note.trim(),
    });
    setSavedInsight(
      getMoodStudyInsight({
        energy: selectedEnergy,
        stress: Number(stress),
        mood: selectedMood,
      })
    );
    setNote('');
  };

  const activeInsight = savedInsight
    ? savedInsight
    : latest
    ? getMoodStudyInsight({
        energy: latest.energy,
        stress: latest.stress,
        mood: latest.mood,
      })
    : null;

  const recentLogs = [...moodLogs].slice(-7).reverse();

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Check-in Form Card — compact vertical spacing to fit laptop viewports cleanly */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center gap-2 mb-0.5">
            <Heart className="w-5 h-5 text-violet-600" />
            <h1 className="font-display text-xl font-bold text-slate-900">
              Mood &amp; Energy Check-in
            </h1>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Log how you feel so Cognify paces your study blocks without burnout.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 5 Expressive Emoji Mood Cards */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                1. How are you feeling right now?
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {MOOD_OPTIONS.map((opt) => {
                  const active = selectedMood === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedMood(opt.value)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                        active
                          ? 'bg-violet-50 border-violet-500 ring-2 ring-violet-500/20 shadow-sm'
                          : 'bg-slate-50/70 border-slate-200/80 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-2xl mb-1">{opt.emoji}</span>
                      <span
                        className={`text-xs font-bold ${
                          active ? 'text-violet-700' : 'text-slate-700'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        {opt.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Energy Level Selector */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                2. Energy Level (Syncs with Dashboard &amp; Planner)
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'Low',
                    desc: 'Gentle tasks',
                    icon: BatteryLow,
                    active: 'bg-rose-500 text-white border-rose-500',
                    idle: 'bg-white text-slate-700 border-slate-200 hover:border-rose-300',
                  },
                  {
                    id: 'Medium',
                    desc: 'Steady pace',
                    icon: BatteryMedium,
                    active: 'bg-amber-500 text-white border-amber-500',
                    idle: 'bg-white text-slate-700 border-slate-200 hover:border-amber-300',
                  },
                  {
                    id: 'High',
                    desc: 'Deep work',
                    icon: Zap,
                    active: 'bg-emerald-500 text-white border-emerald-500',
                    idle: 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300',
                  },
                ].map((lvl) => {
                  const Icon = lvl.icon;
                  const active = selectedEnergy === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setSelectedEnergy(lvl.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        active ? lvl.active : lvl.idle
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
                        <Icon className="w-4 h-4" />
                        {lvl.id}
                      </div>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-white/90' : 'text-slate-500'
                        }`}
                      >
                        {lvl.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stress Level Slider */}
            <div className="px-3.5 py-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  3. Stress Level
                </label>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    stress >= 4
                      ? 'bg-rose-100 text-rose-700'
                      : stress === 3
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {STRESS_LABELS[stress]}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={stress}
                onChange={(e) => setStress(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                <span>1 (Calm)</span>
                <span>3 (Moderate)</span>
                <span>5 (Overwhelmed)</span>
              </div>
            </div>

            {/* Reflection Note */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                4. Quick Reflection Note (Optional)
              </label>
              <textarea
                rows="2"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Feeling stressed about DBMS exam, or feeling confident after SQL practice..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              Save Check-in &amp; Sync Dashboard
            </button>
          </form>
        </div>

        {/* Right: Actionable Study Tip + Weekly Mood & Energy History */}
        <div className="lg:col-span-5 space-y-5 flex flex-col">
          {/* Actionable Study Tip from Mood */}
          {activeInsight ? (
            <div className={`rounded-2xl border p-4 shadow-soft transition-all ${activeInsight.tone}`}>
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${activeInsight.iconBg}`}
                >
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                      {savedInsight ? 'Check-in Insight Applied' : 'Study Tip From Your Mood'}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold mt-0.5">{activeInsight.title}</h3>
                  <p className="text-xs leading-relaxed opacity-90 mt-1">{activeInsight.tip}</p>
                  {onApplyInsightToPlanner && (
                    <button
                      type="button"
                      onClick={onApplyInsightToPlanner}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-800 text-[11px] font-semibold border border-black/10 shadow-sm transition-colors"
                    >
                      {activeInsight.cta}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600">
                    Personalized Pacing
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-900 mt-0.5">
                    Log your first check-in
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                    Share your mood, energy, and stress level on the left to unlock tailored study
                    pacing tips.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Weekly History */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-soft flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Weekly Mood &amp; Energy History
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Last 7 check-ins at a glance</p>
              </div>
              <Sparkles className="w-4 h-4 text-violet-500" />
            </div>

            <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[420px] pr-1">
              {recentLogs.length === 0 ? (
                <div className="py-10 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
                  <Heart className="w-7 h-7 text-violet-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600">No check-ins yet</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Log how you feel today to start tracking your balance.
                  </p>
                </div>
              ) : (
                recentLogs.map((log) => {
                const moodMeta = MOOD_OPTIONS.find((m) => m.value === log.mood) || MOOD_OPTIONS[2];
                const energyBadge =
                  log.energy === 'High'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : log.energy === 'Low'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200';

                return (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{moodMeta.emoji}</span>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {moodMeta.label}{' '}
                            <span className="text-[11px] font-normal text-slate-400">
                              ({log.mood}/5)
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {formatDatePretty(log.date)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${energyBadge}`}
                        >
                          {log.energy}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                          Stress {log.stress}/5
                        </span>
                      </div>
                    </div>
                    {log.note && (
                      <p className="mt-2 text-xs text-slate-600 bg-white rounded-lg px-2.5 py-1.5 border border-slate-100 italic">
                        &ldquo;{log.note}&rdquo;
                      </p>
                    )}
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
