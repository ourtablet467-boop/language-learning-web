export type NativeLang = 'en' | 'bn';

export type CourseId =
  | 'en-mastery'
  | 'en-spoken'
  | 'es'
  | 'ar'
  | 'ja'
  | 'ko'
  | 'de'
  | 'fr';

export type LeagueTierId =
  | 'iron'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'diamond'
  | 'platinum'
  | 'infinity';

export interface CourseInfo {
  id: CourseId;
  title: string;
  titleBn: string;
  subtitle: string;
  subtitleBn: string;
  flag: string;
  nativeScript: string;
  speechLocale: string;
  accentColor: string;
}

export interface LessonNodeData {
  id: string;
  unitId: number;
  order: number;
  title: string;
  titleBn: string;
  cefr: string;
  xpReward: number;
  vocabPreview: string[];
  guideTip: string;
  guideTipBn: string;
}

export interface UnitData {
  id: number;
  cefr: string;
  title: string;
  titleBn: string;
  subtitle: string;
  subtitleBn: string;
  themeColor: 'emerald' | 'sky';
  nodes: LessonNodeData[];
}

export type ExerciseMode =
  | 'sentence_builder'
  | 'listening_challenge'
  | 'match_pairs'
  | 'contextual_quiz';

export interface MatchPair {
  id: string;
  target: string;
  native: string;
}

export interface ExerciseItem {
  id: string;
  mode: ExerciseMode;
  promptEn: string;
  promptBn: string;
  targetText: string;
  transliteration?: string;
  speechText: string;
  speechLocale: string;
  // sentence_builder
  wordTokens?: string[];
  distractorTokens?: string[];
  // listening_challenge & contextual_quiz
  options?: string[];
  correctAnswer: string;
  blankSentence?: string;
  // match_pairs
  pairs?: MatchPair[];
}

export interface SavedMistake {
  id: string;
  courseId: CourseId;
  promptEn: string;
  promptBn: string;
  correctAnswer: string;
  targetText: string;
  speechLocale: string;
  exercise: ExerciseItem;
  savedAt: number;
}

export interface LearnerProfile {
  uid?: string;
  displayName: string;
  photoURL?: string;
  nativeLang: NativeLang;
  targetCourseId: CourseId;
  dailyGoal: number;
  totalXP: number;
  weeklyXP: number;
  dailyXP: number;
  streak: number;
  lastActiveDate: string;
  hearts: number;
  lastHeartLostAt: number;
  completedLessons: string[];
  savedMistakes: SavedMistake[];
  dailyXpLessonsCount: number;
  lastResetDate: string;
  weeklyHistory: boolean[];
  muted: boolean;
  onboarded: boolean;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL?: string;
  countryFlag: string;
  targetCourseId: CourseId;
  weeklyXP: number;
  totalXP: number;
  streak: number;
  leagueTier: LeagueTierId;
  isCurrentUser?: boolean;
}

export interface LessonResultSummary {
  lessonId: string;
  lessonTitle: string;
  xpAwarded: number;
  baseXP: number;
  comboBonusXP: number;
  accuracy: number;
  durationSeconds: number;
  maxCombo: number;
  isSpeedFlagged: boolean;
  isCapReached: boolean;
  isMistakePractice?: boolean;
}
