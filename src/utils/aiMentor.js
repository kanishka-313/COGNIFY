import { formatDatePretty, getDaysUntil, getTodayISO } from './dateUtils';

export function getEffectiveGeminiKey(userKey = '') {
  const localKey = String(userKey || '').trim();
  const envKey = String(import.meta.env?.VITE_GEMINI_API_KEY || '').trim();
  return localKey || envKey;
}

const WELLNESS_CHIP_PROMPTS = new Set([
  "i'm feeling overwhelmed with deadlines",
  'break down my upcoming exam into steps',
  'give me a 2-hour low-energy study plan',
  'best revision technique for memorization',
]);

function buildSystemInstruction({
  studentName,
  major,
  subjects,
  tasks,
  moodLogs,
  energyLevel,
  focusSessions,
  schedule,
}) {
  const today = getTodayISO();
  const pendingTasks = tasks
    .filter((t) => t.status === 'pending')
    .sort((a, b) => getDaysUntil(a.deadline) - getDaysUntil(b.deadline));
  const latestMood = moodLogs[moodLogs.length - 1];
  const todayFocusCount = focusSessions.filter((s) => s.date === today).length;
  const doneBlocks = schedule.filter((b) => b.status === 'done').length;
  const pendingBlocks = schedule.filter((b) => b.status === 'pending').length;

  return `You are COGNIFY, a friendly, concise, and encouraging AI college tutor and wellbeing companion.

Your dual role:
1. Academic Tutor: Answer ANY college/academic or technical question clearly (e.g., DSA, DBMS, Python, Java, Operating Systems, Computer Networks, Discrete Maths, Calculus, Machine Learning, Software Engineering, etc.). Use simple examples, step-by-step breakdowns, time/space complexity when relevant, and clean fenced markdown code blocks (\`\`\`language ... \`\`\`) for code.
2. Wellbeing-Aware Study Mentor: Keep responses concise, structured, and calm—especially if the student's mood or stress shows they feel overwhelmed.

Live Student Context:
- Student Name: ${studentName || 'Student'}${major ? ` (${major})` : ''}
- Enrolled Subjects: ${subjects && subjects.length > 0 ? subjects.join(', ') : 'None added yet'}
- Current Energy Level: ${energyLevel}
- Latest Mood Check-in: ${
    latestMood
      ? `${latestMood.moodLabel} (${latestMood.mood}/5), Stress ${latestMood.stress}/5${
          latestMood.note ? ` — Note: "${latestMood.note}"` : ''
        }`
      : 'Not logged yet'
  }
- Focus Sessions Completed Today: ${todayFocusCount}
- Today's Schedule Progress: ${doneBlocks} done, ${pendingBlocks} remaining
- Pending Tasks (${pendingTasks.length}):
${
  pendingTasks.length > 0
    ? pendingTasks
        .slice(0, 8)
        .map(
          (t) =>
            `  * [${t.priority} Priority | ${t.type}] ${t.subject}: ${t.title} (Due ${formatDatePretty(
              t.deadline
            )}, ~${t.durationMinutes}m)`
        )
        .join('\n')
    : '  * No pending tasks right now.'
}

Formatting guidelines:
- Use crisp markdown: bold headings, concise bullet points, and fenced code blocks with language tags when showing code.
- Stay accurate, practical, and easy to skim on both desktop and mobile.`;
}

function buildConversationContents(chatHistory, newUserMessage) {
  // Take up to last 8 valid messages (excluding error bubbles) and ensure Gemini receives alternating user/model turns starting with 'user'
  const recent = (chatHistory || [])
    .filter((m) => !m.isError && (m.role === 'user' || m.role === 'assistant') && m.content?.trim())
    .slice(-8);

  const normalized = [];
  for (const msg of recent) {
    const geminiRole = msg.role === 'user' ? 'user' : 'model';
    if (normalized.length === 0 && geminiRole !== 'user') {
      // Skip leading model welcome greeting so contents always starts with a 'user' turn
      continue;
    }
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === geminiRole) {
      prev.parts[0].text += `\n\n${msg.content}`;
    } else {
      normalized.push({ role: geminiRole, parts: [{ text: msg.content }] });
    }
  }

  const last = normalized[normalized.length - 1];
  if (last && last.role === 'user') {
    last.parts[0].text += `\n\n${newUserMessage}`;
  } else {
    normalized.push({ role: 'user', parts: [{ text: newUserMessage }] });
  }

  return normalized;
}

export async function generateMentorReply({
  userMessage,
  chatHistory = [],
  studentName = 'Student',
  major = '',
  subjects = [],
  tasks = [],
  moodLogs = [],
  energyLevel = 'Medium',
  focusSessions = [],
  schedule = [],
  geminiApiKey = '',
}) {
  const effectiveKey = getEffectiveGeminiKey(geminiApiKey);
  const today = getTodayISO();
  const pendingTasks = tasks
    .filter((t) => t.status === 'pending')
    .sort((a, b) => getDaysUntil(a.deadline) - getDaysUntil(b.deadline));
  const latestMood = moodLogs[moodLogs.length - 1];
  const todayFocusCount = focusSessions.filter((s) => s.date === today).length;

  // 1. Live Gemini 2.5 Flash Call when API key is connected
  if (effectiveKey) {
    try {
      const systemText = buildSystemInstruction({
        studentName,
        major,
        subjects,
        tasks,
        moodLogs,
        energyLevel,
        focusSessions,
        schedule,
      });

      const contents = buildConversationContents(chatHistory, userMessage);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          effectiveKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemText }],
            },
            contents,
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 1200,
            },
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const apiMsg = data?.error?.message || `HTTP ${response.status} ${response.statusText}`;
        let friendlyError = `Gemini API error (${response.status}): ${apiMsg}`;
        if (response.status === 400 && apiMsg.toLowerCase().includes('api key')) {
          friendlyError =
            'Your Gemini API key appears invalid. Open Settings to verify your key from Google AI Studio (aistudio.google.com).';
        } else if (response.status === 403) {
          friendlyError =
            'Gemini API access was denied (403). Check that the Generative Language API is enabled for your key in Google AI Studio.';
        } else if (response.status === 429) {
          friendlyError =
            'Gemini API rate limit or quota reached (429). Please wait a moment and try again.';
        }
        return { text: friendlyError, source: 'error', isError: true };
      }

      const candidateText = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();

      if (!candidateText) {
        const finishReason = data?.candidates?.[0]?.finishReason;
        return {
          text: finishReason
            ? `Gemini could not complete that response (reason: ${finishReason}). Try rephrasing your question.`
            : 'Gemini returned an empty response. Please try asking again.',
          source: 'error',
          isError: true,
        };
      }

      return { text: candidateText, source: 'gemini', isError: false };
    } catch (err) {
      return {
        text: `Could not reach the Gemini API (${err?.message || 'network error'}). Check your internet connection or verify your API key in Settings.`,
        source: 'error',
        isError: true,
      };
    }
  }

  // 2. Offline Mode (No API key configured)
  await new Promise((resolve) => setTimeout(resolve, 250));
  const normalizedQ = userMessage.trim().toLowerCase();

  // Keep the 4 planner/wellbeing chips genuinely helpful offline
  if (WELLNESS_CHIP_PROMPTS.has(normalizedQ)) {
    return {
      text: buildOfflinePlannerChipReply({
        userMessage,
        pendingTasks,
        latestMood,
        energyLevel,
        todayFocusCount,
      }),
      source: 'local',
      isError: false,
    };
  }

  // For any free-typed academic/subject question without a key, prompt clearly to connect a free Gemini key
  return {
    text: `**Offline Mode — Gemini API Key Required for Subject Q&A**

I'd love to answer **"${userMessage.trim()}"** with clear examples, step-by-step explanations, and code snippets! Right now, no Gemini API key is connected.

- Get a **free API key** in ~30 seconds from **Google AI Studio**: https://aistudio.google.com/apikey
- Click **Connect API Key** above (or open **Settings**) and paste your key—it stays saved privately in your browser's \`localStorage\`.
- Once connected, ask me anything about **DSA, DBMS, Python, Java, OS, CN, Discrete Maths**, or your upcoming exams!`,
    source: 'offline_prompt',
    needsApiKey: true,
    isError: false,
  };
}

function buildOfflinePlannerChipReply({
  userMessage,
  pendingTasks,
  latestMood,
  energyLevel,
  todayFocusCount,
}) {
  const q = userMessage.toLowerCase();
  const topTask = pendingTasks[0];
  const secondTask = pendingTasks[1];
  const examTask = pendingTasks.find((t) => t.type === 'Exam') || topTask;
  const lightTask =
    pendingTasks.find((t) => t.difficulty === 'Low') || pendingTasks[pendingTasks.length - 1];

  const moodPrefix = latestMood
    ? `I see you logged **${latestMood.moodLabel}** mood (stress **${latestMood.stress}/5**) and **${energyLevel} energy** today.`
    : `With your energy at **${energyLevel}** today, let's keep things calm and achievable.`;

  if (q.includes('overwhelmed')) {
    const firstStep = topTask
      ? `- **1. Pick just ONE anchor task:** Focus only on **${topTask.title}** (*${topTask.subject}*, due ${formatDatePretty(
          topTask.deadline
        )}). Everything else can wait.`
      : `- **1. Pick just ONE small task** for the next 20 minutes.`;

    return `Take a slow breath — you don't have to finish everything tonight. ${moodPrefix}

${firstStep}
- **2. Shrink the start:** Open your **Focus Timer** for just **25 minutes** and work on the very first section.
- **3. Protect your rest:** You have completed **${todayFocusCount} focus session${
      todayFocusCount === 1 ? '' : 's'
    }** today. If anything feels too heavy, mark it **Missed** and shift it to tomorrow without guilt.`;
  }

  if (q.includes('break down')) {
    if (!examTask) {
      return `You currently have no pending exams queued! Add your upcoming exam in the **Adaptive Planner**, or connect a free **Gemini API key** from https://aistudio.google.com/apikey to ask subject-specific questions anytime.`;
    }
    return `Let's turn **${examTask.title}** (*${examTask.subject}*, due ${formatDatePretty(
      examTask.deadline
    )}) into 4 calm steps:

- **Step 1 (20m) — Core Concept Map:** List the 3–4 main topics likely to be tested and flag any weak spots.
- **Step 2 (30m) — Active Walkthrough:** Solve 2–3 key worked examples or past problems without peeking at solutions first.
- **Step 3 (20m) — Edge Cases & Mistakes:** Write a tiny cheat-sheet of tricky formulas, definitions, or edge cases.
- **Step 4 (15m) — Self-Quiz Recall:** Close your notes and explain the hardest concept out loud in 3 sentences.`;
  }

  if (q.includes('2-hour')) {
    const t1 = lightTask || topTask;
    const t2 = topTask && t1 && topTask.id !== t1.id ? topTask : secondTask;

    return `Here is a gentle, burnout-free **2-Hour Low-Energy Study Plan**:

- **0:00 – 0:25 | Warm-Up Win:** ${
      t1
        ? `**${t1.title}** (*${t1.subject}*) — do light reading or flashcards only.`
        : 'Review yesterday’s class notes lightly.'
    }
- **0:25 – 0:40 | Recovery Break (15m):** Step away from screens, hydrate, and stretch.
- **0:40 – 1:05 | Core Touchpoint:** ${
      t2
        ? `**${t2.title}** (*${t2.subject}*) — aim for just 2 practice problems or 1 outline.`
        : 'Outline the key section of your top assignment.'
    }
- **1:05 – 1:20 | Recovery Break (15m):** Walk around or grab a snack.
- **1:20 – 1:45 | Consolidation:** Summarize 3 takeaways in bullet points so tomorrow’s revision is effortless.`;
  }

  const subjectRef = topTask
    ? `for **${topTask.subject}** (${topTask.title})`
    : 'for your upcoming subjects';
  return `High-yield, low-stress revision techniques ${subjectRef}:

- **Blurting (Active Recall):** Read one page, close the notebook, and write down everything you remember for 3 minutes. Check gaps in a different color.
- **Feynman Mini-Teach:** Explain the concept out loud in 60 seconds as if teaching a classmate—wherever you pause is the exact gap to review.
- **Spaced 25/5 Cycles:** Use the **Focus Timer** for 25m active recall + 5m movement instead of passive re-reading.`;
}
