export const MAX_HEARTS = 5;
export const HEART_REFILL_SECONDS = 1800; // 30 minutes
export const MIN_LESSON_DURATION_SECONDS = 45;
export const CHECK_COOLDOWN_MS = 1200;
export const DAILY_XP_LESSON_CAP = 15;

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const PRIORITY_TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Vancouver',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Munich',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Asia/Singapore',
  'Asia/Dubai',
];

/**
 * Computes study XP internally based on lesson completion, combo accuracy,
 * anti-bot duration gate, daily cap, and locale calibration.
 */
export function computeStudyXP(params: {
  durationSeconds: number;
  accuracy: number;
  maxCombo: number;
  dailyXpLessonsCount: number;
  isHoneypotTriggered: boolean;
  isUntrustedEvent: boolean;
  isMistakePractice?: boolean;
}): {
  xpAwarded: number;
  baseXP: number;
  comboBonusXP: number;
  isSpeedFlagged: boolean;
  isCapReached: boolean;
} {
  if (params.isHoneypotTriggered || params.isUntrustedEvent) {
    return {
      xpAwarded: 0,
      baseXP: 0,
      comboBonusXP: 0,
      isSpeedFlagged: true,
      isCapReached: false,
    };
  }

  if (params.dailyXpLessonsCount >= DAILY_XP_LESSON_CAP) {
    return {
      xpAwarded: 0,
      baseXP: 0,
      comboBonusXP: 0,
      isSpeedFlagged: false,
      isCapReached: true,
    };
  }

  if (!params.isMistakePractice && params.durationSeconds < MIN_LESSON_DURATION_SECONDS) {
    return {
      xpAwarded: 0,
      baseXP: 0,
      comboBonusXP: 0,
      isSpeedFlagged: true,
      isCapReached: false,
    };
  }

  const baseXP = params.isMistakePractice ? 10 : 15;
  const comboBonusXP =
    !params.isMistakePractice && (params.maxCombo >= 5 || params.accuracy >= 90)
      ? 5
      : 0;

  let multiplier = 1;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = (typeof navigator !== 'undefined' && navigator.language) || '';
    if (
      PRIORITY_TIMEZONES.includes(tz) ||
      ['en-US', 'en-GB', 'en-CA', 'en-AU', 'de-DE'].includes(lang)
    ) {
      multiplier = 2.5;
    }
  } catch {
    multiplier = 1;
  }

  // Cap single-lesson award at 50 XP to align strictly with server-side Firestore delta limit
  const rawTotal = Math.round((baseXP + comboBonusXP) * multiplier);
  const xpAwarded = Math.min(50, rawTotal);

  return {
    xpAwarded,
    baseXP,
    comboBonusXP,
    isSpeedFlagged: false,
    isCapReached: false,
  };
}

export function computeRegeneratedHearts(
  currentHearts: number,
  lastHeartLostAt: number,
  nowMs: number = Date.now()
): {
  hearts: number;
  lastHeartLostAt: number;
  secondsToNextHeart: number;
} {
  if (currentHearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, lastHeartLostAt: 0, secondsToNextHeart: 0 };
  }

  if (!lastHeartLostAt || lastHeartLostAt <= 0) {
    return {
      hearts: currentHearts,
      lastHeartLostAt: nowMs,
      secondsToNextHeart: HEART_REFILL_SECONDS,
    };
  }

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - lastHeartLostAt) / 1000));
  const earned = Math.floor(elapsedSeconds / HEART_REFILL_SECONDS);
  const updatedHearts = Math.min(MAX_HEARTS, currentHearts + earned);

  if (updatedHearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, lastHeartLostAt: 0, secondsToNextHeart: 0 };
  }

  const remainderSeconds = elapsedSeconds % HEART_REFILL_SECONDS;
  const secondsToNextHeart = HEART_REFILL_SECONDS - remainderSeconds;
  const updatedAnchor = lastHeartLostAt + earned * HEART_REFILL_SECONDS * 1000;

  return {
    hearts: updatedHearts,
    lastHeartLostAt: updatedAnchor,
    secondsToNextHeart,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
