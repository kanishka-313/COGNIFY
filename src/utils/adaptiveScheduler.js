import { addDaysISO, getDaysUntil } from './dateUtils';
import { getEffectiveGeminiKey } from './aiMentor';

const PRIORITY_WEIGHT = { High: 30, Medium: 18, Low: 8 };
const DIFFICULTY_WEIGHT = { High: 16, Medium: 10, Low: 4 };

export function getEnergyProfile(energyLevel) {
  switch (energyLevel) {
    case 'High':
      return {
        blockMinutes: 50,
        breakMinutes: 10,
        label: 'Deep Work Mode (50m focus / 10m break)',
        shortTag: 'Deep Work',
      };
    case 'Low':
      return {
        blockMinutes: 25,
        breakMinutes: 15,
        label: 'Gentle Recovery Mode (25m light / 15m recovery)',
        shortTag: 'Gentle Step',
      };
    case 'Medium':
    default:
      return {
        blockMinutes: 35,
        breakMinutes: 10,
        label: 'Balanced Flow Mode (35m core / 10m break)',
        shortTag: 'Balanced Flow',
      };
  }
}

function formatClockTime(totalMinutesFromMidnight) {
  const normalized = ((totalMinutesFromMidnight % 1440) + 1440) % 1440;
  const hrs24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
  return `${String(hrs12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

function scoreTask(task, energyLevel, isMissedBoost = false) {
  const daysUntil = getDaysUntil(task.deadline);
  const urgencyScore =
    daysUntil <= 0 ? 55 : daysUntil === 1 ? 42 : daysUntil <= 3 ? 28 : Math.max(4, 20 - daysUntil * 2);
  const priorityScore = PRIORITY_WEIGHT[task.priority] ?? 15;
  const difficultyScore = DIFFICULTY_WEIGHT[task.difficulty] ?? 8;

  let energyFitScore = 0;
  if (energyLevel === 'High') {
    energyFitScore = task.difficulty === 'High' ? 22 : task.difficulty === 'Medium' ? 10 : 0;
  } else if (energyLevel === 'Low') {
    // Low energy favors lighter, bite-sized wins unless deadline is tomorrow/today
    energyFitScore = task.difficulty === 'Low' ? 24 : task.difficulty === 'Medium' ? 12 : -8;
  } else {
    energyFitScore = task.difficulty === 'Medium' ? 15 : 8;
  }

  const missedBonus = isMissedBoost ? 16 : 0;
  return urgencyScore + priorityScore + difficultyScore + energyFitScore + missedBonus;
}

function orderTasksForEnergy(tasks, energyLevel, missedTaskIds = new Set()) {
  const scored = [...tasks].map((t) => ({
    task: t,
    score: scoreTask(t, energyLevel, missedTaskIds.has(t.id)),
  }));

  scored.sort((a, b) => b.score - a.score);

  // For Medium energy, gently alternate heavy & light tasks so focus doesn't crash
  if (energyLevel === 'Medium' && scored.length > 2) {
    const heavy = scored.filter((s) => s.task.difficulty === 'High');
    const lightOrMed = scored.filter((s) => s.task.difficulty !== 'High');
    const interleaved = [];
    while (heavy.length || lightOrMed.length) {
      if (heavy.length) interleaved.push(heavy.shift());
      if (lightOrMed.length) interleaved.push(lightOrMed.shift());
    }
    return interleaved.map((i) => i.task);
  }

  // For Low energy, keep max 1 high-difficulty urgent task early and keep light ones accessible
  if (energyLevel === 'Low') {
    return scored.map((s) => s.task);
  }

  return scored.map((s) => s.task);
}

async function tryGeminiScheduleOrder({ tasks, energyLevel, capacityHours, geminiApiKey, isReplan }) {
  const effectiveKey = getEffectiveGeminiKey(geminiApiKey);
  if (!effectiveKey) return null;

  try {
    const prompt = `You are Cognify's calm student study planner.
Student state:
- Current Energy Level: ${energyLevel}
- Available Study Capacity: ${capacityHours} hours
- Mode: ${isReplan ? 'Replanning remaining day after missed task(s)' : 'Fresh daily schedule'}

Pending tasks (JSON):
${JSON.stringify(
  tasks.map((t) => ({
    id: t.id,
    title: t.title,
    subject: t.subject,
    type: t.type,
    deadline: t.deadline,
    durationMinutes: t.durationMinutes,
    difficulty: t.difficulty,
    priority: t.priority,
  }))
)}

Return ONLY valid JSON with this exact shape (no markdown fences):
{
  "orderedTaskIds": ["task-id-1", "task-id-2"],
  "rationale": "One warm, encouraging 1-2 sentence explanation tailored to their energy level and deadlines."
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        effectiveKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3 },
        }),
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed.orderedTaskIds)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function buildBlocksFromOrderedTasks({
  orderedTasks,
  remainingMinutes,
  energyLevel,
  startMinutesFromMidnight,
  missedTaskIds = new Set(),
}) {
  const profile = getEnergyProfile(energyLevel);
  const blocks = [];
  const scheduledTaskIds = new Set();
  const deferredTasks = [];

  let usedMinutes = 0;
  let cursorClock = startMinutesFromMidnight;

  for (const task of orderedTasks) {
    const remainingCapacity = remainingMinutes - usedMinutes;
    if (remainingCapacity < 20) {
      deferredTasks.push(task);
      continue;
    }

    // Split long tasks into energy-appropriate blocks
    const idealChunk = profile.blockMinutes;
    const taskTotal = Math.max(20, Number(task.durationMinutes) || idealChunk);

    // For Low energy, cap a single task today to 2 bite-sized chunks max unless super urgent
    const maxChunksToday =
      energyLevel === 'Low' && task.difficulty === 'High'
        ? 1
        : Math.ceil(taskTotal / idealChunk);

    let taskMinutesLeft = taskTotal;
    let partIndex = 1;
    let scheduledAnyForTask = false;

    const totalPartsPlanned = Math.min(maxChunksToday, Math.ceil(taskTotal / idealChunk));

    while (taskMinutesLeft > 0 && partIndex <= totalPartsPlanned) {
      const spaceLeft = remainingMinutes - usedMinutes;
      if (spaceLeft < 20) break;

      const chunkDur = Math.min(idealChunk, taskMinutesLeft, spaceLeft);
      if (chunkDur < 20) break;

      const titleSuffix = totalPartsPlanned > 1 ? ` (Part ${partIndex}/${totalPartsPlanned})` : '';
      const breakDur = profile.breakMinutes;

      let energyTag = profile.shortTag;
      if (missedTaskIds.has(task.id)) {
        energyTag = 'Rescheduled Priority';
      } else if (energyLevel === 'Low' && task.difficulty === 'High') {
        energyTag = 'Gentle Micro-Step';
      } else if (task.difficulty === 'Low') {
        energyTag = 'Light Win';
      }

      blocks.push({
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        taskId: task.id,
        title: `${task.title}${titleSuffix}`,
        subject: task.subject,
        type: task.type,
        startTime: formatClockTime(cursorClock),
        endTime: formatClockTime(cursorClock + chunkDur),
        durationMinutes: chunkDur,
        breakAfterMinutes: breakDur,
        difficulty: task.difficulty,
        priority: task.priority,
        status: 'pending',
        energyTag,
      });

      usedMinutes += chunkDur;
      cursorClock += chunkDur + breakDur;
      taskMinutesLeft -= chunkDur;
      partIndex += 1;
      scheduledAnyForTask = true;
    }

    if (scheduledAnyForTask) {
      scheduledTaskIds.add(task.id);
    } else {
      deferredTasks.push(task);
    }
  }

  return { blocks, deferredTasks, scheduledTaskIds, usedMinutes };
}

export async function generateAdaptiveSchedule({
  tasks,
  capacityHours,
  energyLevel,
  geminiApiKey = '',
}) {
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const totalCapacityMinutes = Math.max(60, Math.round(capacityHours * 60));

  let orderedTasks = orderTasksForEnergy(pendingTasks, energyLevel);
  let rationale = buildLocalRationale(energyLevel, capacityHours, orderedTasks.length, 0);
  let usedGemini = false;

  const geminiResult = await tryGeminiScheduleOrder({
    tasks: pendingTasks,
    energyLevel,
    capacityHours,
    geminiApiKey,
    isReplan: false,
  });

  if (geminiResult) {
    const taskMap = new Map(pendingTasks.map((t) => [t.id, t]));
    const reordered = [];
    geminiResult.orderedTaskIds.forEach((id) => {
      if (taskMap.has(id)) {
        reordered.push(taskMap.get(id));
        taskMap.delete(id);
      }
    });
    taskMap.forEach((t) => reordered.push(t));
    if (reordered.length > 0) {
      orderedTasks = reordered;
      usedGemini = true;
    }
    if (geminiResult.rationale) {
      rationale = geminiResult.rationale;
    }
  }

  // Start at 9:00 AM (540 mins) or next rounded 15-min slot
  const startClock = 9 * 60;
  const { blocks, deferredTasks } = buildBlocksFromOrderedTasks({
    orderedTasks,
    remainingMinutes: totalCapacityMinutes,
    energyLevel,
    startMinutesFromMidnight: startClock,
  });

  if (!usedGemini) {
    rationale = buildLocalRationale(energyLevel, capacityHours, blocks.length, deferredTasks.length);
  }

  return {
    schedule: blocks,
    deferredTasks,
    rationale,
    usedGemini,
  };
}

export async function replanRemainingDay({
  currentSchedule,
  tasks,
  capacityHours,
  energyLevel,
  geminiApiKey = '',
}) {
  const doneBlocks = currentSchedule.filter((b) => b.status === 'done');
  const missedBlocks = currentSchedule.filter((b) => b.status === 'missed');
  const pendingBlocks = currentSchedule.filter((b) => b.status === 'pending');

  const completedMinutes = doneBlocks.reduce((acc, b) => acc + b.durationMinutes, 0);
  const totalCapacityMinutes = Math.max(60, Math.round(capacityHours * 60));

  // If user already exceeded or nearly reached capacity, still allow a realistic minimum or strictly enforce cap
  const rawRemaining = totalCapacityMinutes - completedMinutes;
  const remainingMinutes = Math.max(0, rawRemaining);

  const missedTaskIds = new Set(missedBlocks.map((b) => b.taskId));
  const activeTaskIds = new Set([
    ...missedBlocks.map((b) => b.taskId),
    ...pendingBlocks.map((b) => b.taskId),
  ]);

  // Also include any pending tasks not yet completed
  const tasksToReplan = tasks.filter(
    (t) => t.status === 'pending' && (activeTaskIds.has(t.id) || missedTaskIds.has(t.id))
  );

  // If user clicked replan with pending tasks that weren't in currentSchedule yet, include all pending tasks
  const allPending = tasks.filter((t) => t.status === 'pending');
  const candidateTasks = tasksToReplan.length > 0 ? tasksToReplan : allPending;

  let orderedTasks = orderTasksForEnergy(candidateTasks, energyLevel, missedTaskIds);
  let usedGemini = false;
  let geminiRationale = '';

  const geminiResult = await tryGeminiScheduleOrder({
    tasks: candidateTasks,
    energyLevel,
    capacityHours: Number((remainingMinutes / 60).toFixed(1)),
    geminiApiKey,
    isReplan: true,
  });

  if (geminiResult) {
    const taskMap = new Map(candidateTasks.map((t) => [t.id, t]));
    const reordered = [];
    geminiResult.orderedTaskIds.forEach((id) => {
      if (taskMap.has(id)) {
        reordered.push(taskMap.get(id));
        taskMap.delete(id);
      }
    });
    taskMap.forEach((t) => reordered.push(t));
    if (reordered.length > 0) {
      orderedTasks = reordered;
      usedGemini = true;
    }
    if (geminiResult.rationale) {
      geminiRationale = geminiResult.rationale;
    }
  }

  // Compute start time after current time or after last done block
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const roundedNow = Math.ceil(nowMinutes / 15) * 15;
  const startClock = Math.max(9 * 60, Math.min(20 * 60, roundedNow));

  const { blocks: replannedBlocks, deferredTasks } = buildBlocksFromOrderedTasks({
    orderedTasks,
    remainingMinutes,
    energyLevel,
    startMinutesFromMidnight: startClock,
    missedTaskIds,
  });

  // Sort deferred tasks so lowest-priority ones are reported clearly
  const tomorrowISO = addDaysISO(1);
  const deferredSummary = deferredTasks.map((t) => ({
    ...t,
    suggestedDate: tomorrowISO,
  }));

  const rationale =
    geminiRationale ||
    (deferredSummary.length > 0
      ? `Kept your ${capacityHours}h daily cap intact: prioritized urgent & missed tasks for today and gently moved ${deferredSummary.length} lower-priority task${
          deferredSummary.length > 1 ? 's' : ''
        } to tomorrow to prevent burnout.`
      : `Rebalanced your remaining ${Math.round(remainingMinutes)}m around your ${energyLevel.toLowerCase()} energy level so you can finish strong without cramming.`);

  return {
    schedule: [...doneBlocks, ...replannedBlocks],
    deferredTasks: deferredSummary,
    rationale,
    usedGemini,
  };
}

function buildLocalRationale(energyLevel, capacityHours, blockCount, deferredCount) {
  const base =
    energyLevel === 'High'
      ? `High energy detected — scheduled challenging & urgent work first in 50m deep-work blocks within your ${capacityHours}h cap.`
      : energyLevel === 'Low'
      ? `Low energy detected — organized ${blockCount} gentle 25m bite-sized blocks with 15m recovery breaks so you make steady progress without burnout.`
      : `Balanced Medium energy plan — mixed core deadlines with lighter review in 35m blocks + 10m breaks across ${capacityHours}h.`;

  if (deferredCount > 0) {
    return `${base} Kept ${deferredCount} lower-priority task${deferredCount > 1 ? 's' : ''} queued for tomorrow to honor your limit.`;
  }
  return base;
}
