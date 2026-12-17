import React, { useState } from 'react';
import {
  BrainCircuit,
  User,
  GraduationCap,
  Clock,
  BookOpen,
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { getSubjectColor } from '../utils/storage';

const QUICK_SUBJECT_SUGGESTIONS = [
  'Data Structures',
  'Database Management Systems',
  'Operating Systems',
  'Computer Networks',
  'Calculus & Linear Algebra',
  'Machine Learning',
  'Software Engineering',
];

export default function OnboardingWizard({
  initialName,
  initialMajor,
  initialCapacity,
  onComplete,
}) {
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(initialName || 'Student');
  const [major, setMajor] = useState(initialMajor || '');
  const [dailyHours, setDailyHours] = useState(initialCapacity || 4);
  const [subjects, setSubjects] = useState([]);
  const [subjectInput, setSubjectInput] = useState('');

  const handleAddSubject = (rawName) => {
    const clean = (rawName ?? subjectInput).trim();
    if (!clean) return;
    if (subjects.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      if (rawName === undefined) setSubjectInput('');
      return;
    }
    if (subjects.length >= 8) return;
    setSubjects((prev) => [...prev, clean]);
    if (rawName === undefined) setSubjectInput('');
  };

  const handleRemoveSubject = (sub) => {
    setSubjects((prev) => prev.filter((s) => s !== sub));
  };

  const handleFinish = (skipSubjects = false) => {
    onComplete({
      studentName: displayName.trim() || 'Student',
      major: major.trim(),
      dailyCapacityHours: Number(dailyHours) || 4,
      subjects: skipSubjects ? [] : subjects,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] relative overflow-hidden flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="absolute -top-32 right-0 w-96 h-96 rounded-full bg-violet-200/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-0 w-96 h-96 rounded-full bg-indigo-200/40 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-xl animate-fade-in">
        {/* Top Brand + Progress */}
        <div className="flex items-center justify-between mb-5 px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-bold text-base text-slate-900 block leading-none">
                COGNIFY Setup
              </span>
              <span className="text-[11px] text-slate-500">Step {step} of 2</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-10 rounded-full transition-colors ${
                step >= 1 ? 'bg-violet-600' : 'bg-slate-200'
              }`}
            />
            <span
              className={`h-2 w-10 rounded-full transition-colors ${
                step >= 2 ? 'bg-violet-600' : 'bg-slate-200'
              }`}
            />
          </div>
        </div>

        {/* Wizard Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 sm:p-8">
          {step === 1 ? (
            <div className="space-y-5">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-semibold mb-2">
                  Step 1 — Profile &amp; Goal
                </span>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  Let&apos;s personalize your workspace
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Tell us a bit about your study routine so Cognify sets realistic daily limits.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Display Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your first name"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  College Year / Major <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    placeholder="e.g., B.Tech IT — 2nd Year"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/70">
                <div className="flex items-center justify-between mb-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-violet-600" />
                    Daily Available Study Hours
                  </label>
                  <span className="px-2.5 py-0.5 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold">
                    {dailyHours} hrs / day
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>1h (Light)</span>
                  <span>5h (Balanced)</span>
                  <span>10h (Intensive)</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  Next: Add Your Subjects
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-semibold mb-2">
                  Step 2 — Add Your Subjects
                </span>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  What are you studying this term?
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Add 2–5 subjects so they&apos;re ready in your Adaptive Planner (or skip and add later).
                </p>
              </div>

              {/* Add Custom Subject Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddSubject();
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    placeholder="Type a subject (e.g., Operating Systems)"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </form>

              {/* Quick Suggestion Chips */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Quick tap to add common subjects
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SUBJECT_SUGGESTIONS.map((s) => {
                    const alreadyAdded = subjects.some(
                      (item) => item.toLowerCase() === s.toLowerCase()
                    );
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          alreadyAdded ? handleRemoveSubject(s) : handleAddSubject(s)
                        }
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          alreadyAdded
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-violet-300 hover:text-violet-700'
                        }`}
                      >
                        {alreadyAdded ? `✓ ${s}` : `+ ${s}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Subjects List */}
              <div className="min-h-[76px] p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                {subjects.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-3">
                    No subjects added yet—type one above, tap a suggestion, or skip for now.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((sub) => (
                      <span
                        key={sub}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-sm"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: getSubjectColor(sub, subjects) }}
                        />
                        {sub}
                        <button
                          type="button"
                          onClick={() => handleRemoveSubject(sub)}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label={`Remove ${sub}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinish(true)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700 px-2 py-2"
                  >
                    Skip &amp; add later
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleFinish(false)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <Check className="w-4 h-4" />
                  Finish &amp; Enter COGNIFY
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
