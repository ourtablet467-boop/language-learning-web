import React, { Component, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpenText,
  ChevronDown,
  Compass,
  Menu,
  Mic,
  ScanSearch,
  Settings,
  Trophy,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CourseSwitcherSheet } from './components/CourseSwitcherSheet';
import { ExerciseEngine } from './components/ExerciseEngine';
import { GrammarXRayView } from './components/GrammarXRayView';
import { LeaderboardView } from './components/LeaderboardView';
import { LessonComplete } from './components/LessonComplete';
import { LessonPath } from './components/LessonPath';
import { OnboardingWizard } from './components/OnboardingWizard';
import { OutOfHeartsModal } from './components/OutOfHeartsModal';
import { ProfileView } from './components/ProfileView';
import { RightStatsSidebar } from './components/RightStatsSidebar';
import { SettingsView } from './components/SettingsView';
import { StoriesView } from './components/StoriesView';
import { LingoSproutLogo } from './components/StudyMascot';
import { TopBar } from './components/TopBar';
import { VoiceRoleplayView } from './components/VoiceRoleplayView';
import { getCourseById, getUnitsForCourse } from './data/coursesData';
import { getExercisesForLesson } from './data/exercisesData';
import {
  auth,
  fetchRemoteLearnerProfile,
  logLessonAttemptToFirestore,
  signInWithGoogleAccount,
  signOutAccount,
  syncProfileToFirestore,
} from './firebase';
import {
  CourseId,
  ExerciseItem,
  LearnerProfile,
  LessonNodeData,
  LessonResultSummary,
  NativeLang,
} from './types/language';
import {
  computeRegeneratedHearts,
  getTodayDateString,
  MAX_HEARTS,
} from './utils/antiCheat';
import { sounds } from './utils/sounds';

const STORAGE_KEY = 'vocasprout_learner_v1';
const STORIES_STORAGE_KEY = 'lingosprout_completed_stories_v1';

type ActiveTab =
  | 'learn'
  | 'stories'
  | 'xray'
  | 'roleplay'
  | 'leagues'
  | 'profile'
  | 'settings';

interface ActiveLessonSession {
  lessonId: string;
  lessonTitle: string;
  exercises: ExerciseItem[];
  isMistakePractice?: boolean;
}

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-md mx-auto min-h-screen bg-[#F7F9FA] flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-xl font-black text-slate-900">
            Something went wrong
          </h1>
          <p className="text-sm font-bold text-slate-500 mt-2 mb-4">
            Please reload the app to restore your learning session.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-3 rounded-2xl border-b-4 bg-[#58CC02] border-[#46A302] text-white font-extrabold text-sm cursor-pointer"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function getDefaultProfile(): LearnerProfile {
  const today = getTodayDateString();
  return {
    displayName: 'Guest Scholar',
    nativeLang: 'en',
    targetCourseId: 'en-mastery',
    dailyGoal: 50,
    totalXP: 0,
    weeklyXP: 0,
    dailyXP: 0,
    streak: 1,
    lastActiveDate: today,
    hearts: MAX_HEARTS,
    lastHeartLostAt: 0,
    completedLessons: [],
    savedMistakes: [],
    dailyXpLessonsCount: 0,
    lastResetDate: today,
    weeklyHistory: [true, false, false, false, false, false, false],
    muted: sounds.isMuted(),
    onboarded: false,
  };
}

function loadInitialProfile(): LearnerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<LearnerProfile>;
    const today = getTodayDateString();
    const isNewDay = parsed.lastResetDate !== today;

    const regen = computeRegeneratedHearts(
      parsed.hearts ?? MAX_HEARTS,
      parsed.lastHeartLostAt ?? 0
    );

    return {
      ...getDefaultProfile(),
      ...parsed,
      hearts: regen.hearts,
      lastHeartLostAt: regen.lastHeartLostAt,
      dailyXP: isNewDay ? 0 : parsed.dailyXP ?? 0,
      dailyXpLessonsCount: isNewDay ? 0 : parsed.dailyXpLessonsCount ?? 0,
      lastResetDate: today,
    };
  } catch {
    return getDefaultProfile();
  }
}

function loadCompletedStories(): string[] {
  try {
    const raw = localStorage.getItem(STORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [profile, setProfile] = useState<LearnerProfile>(loadInitialProfile);
  const [completedStories, setCompletedStories] = useState<string[]>(
    loadCompletedStories
  );
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');
  const [courseSwitcherOpen, setCourseSwitcherOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [heartModalOpen, setHeartModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState<ActiveLessonSession | null>(
    null
  );
  const [lessonSummary, setLessonSummary] =
    useState<LessonResultSummary | null>(null);
  const [secondsToNextHeart, setSecondsToNextHeart] = useState<number>(0);
  const [heartShakeKey, setHeartShakeKey] = useState<number>(0);

  // Persist locally on every profile change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORIES_STORAGE_KEY,
        JSON.stringify(completedStories)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [completedStories]);

  // Passive 30-minute heart regeneration interval
  useEffect(() => {
    const tick = () => {
      setProfile((prev) => {
        const regen = computeRegeneratedHearts(prev.hearts, prev.lastHeartLostAt);
        setSecondsToNextHeart(regen.secondsToNextHeart);
        if (
          regen.hearts !== prev.hearts ||
          regen.lastHeartLostAt !== prev.lastHeartLostAt
        ) {
          return {
            ...prev,
            hearts: regen.hearts,
            lastHeartLostAt: regen.lastHeartLostAt,
          };
        }
        return prev;
      });
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Firebase Auth state & profile merge
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const remote = await fetchRemoteLearnerProfile(user.uid);
          if (remote) {
            setProfile((prev) => {
              const mergedCompleted = Array.from(
                new Set([
                  ...(prev.completedLessons || []),
                  ...(remote.completedLessons || []),
                ])
              );
              const merged: LearnerProfile = {
                ...prev,
                uid: user.uid,
                displayName:
                  user.displayName || remote.displayName || prev.displayName,
                photoURL: user.photoURL || remote.photoURL || prev.photoURL,
                totalXP: Math.max(prev.totalXP, remote.totalXP || 0),
                weeklyXP: Math.max(prev.weeklyXP, remote.weeklyXP || 0),
                streak: Math.max(prev.streak, remote.streak || 1),
                completedLessons: mergedCompleted,
                onboarded: true,
              };
              syncProfileToFirestore(user, merged).catch(() => {});
              return merged;
            });
          } else {
            setProfile((prev) => {
              const updated: LearnerProfile = {
                ...prev,
                uid: user.uid,
                displayName: user.displayName || prev.displayName,
                photoURL: user.photoURL || prev.photoURL,
              };
              syncProfileToFirestore(user, updated).catch(() => {});
              return updated;
            });
          }
        } catch {
          // Keep offline/guest state intact if Firestore fails
        }
      }
    });
    return () => unsub();
  }, []);

  const syncIfSignedIn = (nextProfile: LearnerProfile) => {
    if (firebaseUser) {
      syncProfileToFirestore(firebaseUser, nextProfile).catch(() => {});
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogleAccount();
    } catch {
      // User closed popup or auth unavailable
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAccount();
      setProfile((prev) => ({
        ...prev,
        uid: undefined,
        displayName: 'Guest Scholar',
        photoURL: undefined,
      }));
    } catch {
      // Ignore
    }
  };

  const handleOnboardingComplete = (config: {
    nativeLang: NativeLang;
    targetCourseId: CourseId;
    dailyGoal: number;
  }) => {
    setProfile((prev) => {
      const next: LearnerProfile = {
        ...prev,
        ...config,
        onboarded: true,
      };
      syncIfSignedIn(next);
      return next;
    });
  };

  const handleToggleMute = () => {
    const nextMuted = !profile.muted;
    sounds.setMuted(nextMuted);
    if (!nextMuted) sounds.click();
    setProfile((prev) => ({ ...prev, muted: nextMuted }));
  };

  const awardBonusXP = (xpAmount: number) => {
    if (xpAmount <= 0) return;
    const today = getTodayDateString();
    setProfile((prev) => {
      const isNewDay = prev.lastResetDate !== today;
      const currentDailyXP = isNewDay ? 0 : prev.dailyXP;
      const nextStreak = prev.lastActiveDate !== today ? prev.streak + 1 : prev.streak;
      const dayIdx = (new Date().getDay() + 1) % 7;
      const nextHistory = [...prev.weeklyHistory];
      nextHistory[dayIdx] = true;

      const nextProfile: LearnerProfile = {
        ...prev,
        totalXP: prev.totalXP + xpAmount,
        weeklyXP: prev.weeklyXP + xpAmount,
        dailyXP: currentDailyXP + xpAmount,
        streak: nextStreak,
        lastActiveDate: today,
        lastResetDate: today,
        weeklyHistory: nextHistory,
      };
      syncIfSignedIn(nextProfile);
      return nextProfile;
    });
  };

  const handleCompleteStory = (storyId: string, xpReward: number) => {
    const alreadyDone = completedStories.includes(storyId);
    if (!alreadyDone) {
      setCompletedStories((prev) => [...prev, storyId]);
      awardBonusXP(xpReward);
    } else {
      awardBonusXP(5);
    }
  };

  const handleStartLesson = (node: LessonNodeData) => {
    const exercises = getExercisesForLesson(profile.targetCourseId, node.id);
    setLessonSummary(null);
    setActiveLesson({
      lessonId: node.id,
      lessonTitle: profile.nativeLang === 'bn' ? node.titleBn : node.title,
      exercises,
      isMistakePractice: false,
    });
  };

  const handleStartMistakePractice = () => {
    const relevant = profile.savedMistakes.filter(
      (m) => m.courseId === profile.targetCourseId
    );
    const pool = relevant.length > 0 ? relevant : profile.savedMistakes;
    if (pool.length === 0) return;

    setLessonSummary(null);
    setActiveLesson({
      lessonId: 'mistake-review',
      lessonTitle:
        profile.nativeLang === 'bn'
          ? 'ভুল সংশোধন অনুশীলন'
          : 'Mistake Practice Deck',
      exercises: pool.slice(0, 6).map((m) => m.exercise),
      isMistakePractice: true,
    });
  };

  const handleLoseHeart = (): number => {
    let remaining = 0;
    setHeartShakeKey((k) => k + 1);
    setProfile((prev) => {
      const nextHearts = Math.max(0, prev.hearts - 1);
      remaining = nextHearts;
      const nextAnchor =
        prev.hearts === MAX_HEARTS || prev.lastHeartLostAt === 0
          ? Date.now()
          : prev.lastHeartLostAt;
      const next: LearnerProfile = {
        ...prev,
        hearts: nextHearts,
        lastHeartLostAt: nextAnchor,
      };
      syncIfSignedIn(next);
      return next;
    });
    return remaining;
  };

  const handleRefillHeart = () => {
    setProfile((prev) => {
      const nextHearts = Math.min(MAX_HEARTS, prev.hearts + 1);
      const next: LearnerProfile = {
        ...prev,
        hearts: nextHearts,
        lastHeartLostAt: nextHearts >= MAX_HEARTS ? 0 : prev.lastHeartLostAt,
      };
      syncIfSignedIn(next);
      return next;
    });
  };

  const handleSaveMistake = (ex: ExerciseItem) => {
    setProfile((prev) => {
      if (prev.savedMistakes.some((m) => m.id === ex.id)) return prev;
      const entry = {
        id: ex.id,
        courseId: prev.targetCourseId,
        promptEn: ex.promptEn,
        promptBn: ex.promptBn,
        correctAnswer: ex.correctAnswer,
        targetText: ex.targetText,
        speechLocale: ex.speechLocale,
        exercise: ex,
        savedAt: Date.now(),
      };
      return {
        ...prev,
        savedMistakes: [entry, ...prev.savedMistakes].slice(0, 20),
      };
    });
  };

  const handleLessonComplete = (summary: LessonResultSummary) => {
    const today = getTodayDateString();
    const completionKey = `${profile.targetCourseId}:${summary.lessonId}`;

    setProfile((prev) => {
      const isNewDay = prev.lastResetDate !== today;
      const currentDailyCount = isNewDay ? 0 : prev.dailyXpLessonsCount;
      const currentDailyXP = isNewDay ? 0 : prev.dailyXP;

      let nextStreak = prev.streak;
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.streak + 1;
      }

      const dayIdx = (new Date().getDay() + 1) % 7;
      const nextHistory = [...prev.weeklyHistory];
      nextHistory[dayIdx] = true;

      const updatedCompleted =
        !summary.isMistakePractice &&
        !prev.completedLessons.includes(completionKey)
          ? [...prev.completedLessons, completionKey]
          : prev.completedLessons;

      const updatedMistakes = summary.isMistakePractice
        ? prev.savedMistakes.filter((m) => m.courseId !== prev.targetCourseId)
        : prev.savedMistakes;

      const bonusHeart =
        summary.isMistakePractice && prev.hearts < MAX_HEARTS ? 1 : 0;
      const nextHearts = Math.min(MAX_HEARTS, prev.hearts + bonusHeart);

      const nextProfile: LearnerProfile = {
        ...prev,
        totalXP: prev.totalXP + summary.xpAwarded,
        weeklyXP: prev.weeklyXP + summary.xpAwarded,
        dailyXP: currentDailyXP + summary.xpAwarded,
        dailyXpLessonsCount:
          summary.xpAwarded > 0 ? currentDailyCount + 1 : currentDailyCount,
        streak: nextStreak,
        lastActiveDate: today,
        lastResetDate: today,
        weeklyHistory: nextHistory,
        completedLessons: updatedCompleted,
        savedMistakes: updatedMistakes,
        hearts: nextHearts,
        lastHeartLostAt: nextHearts >= MAX_HEARTS ? 0 : prev.lastHeartLostAt,
      };

      syncIfSignedIn(nextProfile);
      return nextProfile;
    });

    if (firebaseUser) {
      logLessonAttemptToFirestore({
        uid: firebaseUser.uid,
        courseId: profile.targetCourseId,
        lessonId: summary.lessonId,
        accuracy: summary.accuracy,
        durationSeconds: summary.durationSeconds,
        xpAwarded: summary.xpAwarded,
        isValid: !summary.isSpeedFlagged && !summary.isCapReached,
      }).catch(() => {});
    }

    setActiveLesson(null);
    setLessonSummary(summary);
  };

  const handleResetProgress = () => {
    const fresh = getDefaultProfile();
    setCompletedStories([]);
    setProfile(fresh);
    setActiveTab('learn');
  };

  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);
  const hasAnyUnits = getUnitsForCourse(profile.targetCourseId).length > 0;
  void hasAnyUnits;

  const navItems: {
    id: ActiveTab;
    labelEn: string;
    labelBn: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'learn',
      labelEn: 'Home',
      labelBn: 'হোম পাঠ',
      icon: Compass,
      accent: 'bg-[#DDF4FF] border-[#1CB0F6] text-[#1899D6]',
    },
    {
      id: 'stories',
      labelEn: 'Stories',
      labelBn: 'গল্প',
      icon: BookOpenText,
      accent: 'bg-[#E9FCD9] border-[#58CC02] text-[#46A302]',
    },
    {
      id: 'xray',
      labelEn: 'Grammar X-Ray',
      labelBn: 'ব্যাকরণ X-Ray',
      icon: ScanSearch,
      accent: 'bg-sky-50 border-[#1CB0F6] text-[#1899D6]',
    },
    {
      id: 'roleplay',
      labelEn: 'AI Roleplay',
      labelBn: 'AI কথোপকথন',
      icon: Mic,
      accent: 'bg-[#E9FCD9] border-[#58CC02] text-[#46A302]',
    },
    {
      id: 'leagues',
      labelEn: 'Leagues',
      labelBn: 'লিগ',
      icon: Trophy,
      accent: 'bg-[#FFF5D6] border-[#FFC800] text-amber-700',
    },
    {
      id: 'profile',
      labelEn: 'Profile',
      labelBn: 'প্রোফাইল',
      icon: UserIcon,
      accent: 'bg-[#E9FCD9] border-[#58CC02] text-[#46A302]',
    },
    {
      id: 'settings',
      labelEn: 'Settings',
      labelBn: 'সেটিংস',
      icon: Settings,
      accent: 'bg-slate-100 border-slate-400 text-slate-900',
    },
  ];

  // Full-focus modal flows (Onboarding, Active Exercise, Lesson Complete)
  if (!profile.onboarded) {
    return (
      <AppErrorBoundary>
        <div className="min-h-screen bg-[#EEF2F5] flex justify-center">
          <div className="w-full max-w-lg min-h-screen bg-[#F7F9FA] shadow-2xl border-x border-slate-200/80 flex flex-col">
            <OnboardingWizard onComplete={handleOnboardingComplete} />
          </div>
        </div>
      </AppErrorBoundary>
    );
  }

  if (lessonSummary) {
    return (
      <AppErrorBoundary>
        <div className="min-h-screen bg-[#EEF2F5] flex justify-center">
          <div className="w-full max-w-lg min-h-screen bg-[#F7F9FA] shadow-2xl border-x border-slate-200/80 flex flex-col">
            <LessonComplete
              summary={lessonSummary}
              isBn={isBn}
              isGuest={!firebaseUser}
              onGoogleSignIn={handleGoogleSignIn}
              onContinue={() => setLessonSummary(null)}
            />
          </div>
        </div>
      </AppErrorBoundary>
    );
  }

  if (activeLesson) {
    return (
      <AppErrorBoundary>
        <div className="min-h-screen bg-[#EEF2F5] flex justify-center">
          <div className="w-full max-w-xl min-h-screen bg-[#F7F9FA] shadow-2xl border-x border-slate-200/80 flex flex-col">
            <ExerciseEngine
              courseId={profile.targetCourseId}
              lessonId={activeLesson.lessonId}
              lessonTitle={activeLesson.lessonTitle}
              exercises={activeLesson.exercises}
              nativeLang={profile.nativeLang}
              hearts={profile.hearts}
              secondsToNextHeart={secondsToNextHeart}
              hasSavedMistakes={profile.savedMistakes.length > 0}
              dailyXpLessonsCount={profile.dailyXpLessonsCount}
              isMistakePractice={activeLesson.isMistakePractice}
              onLoseHeart={handleLoseHeart}
              onRefillHeart={handleRefillHeart}
              onSaveMistake={handleSaveMistake}
              onComplete={handleLessonComplete}
              onSwitchToMistakePractice={handleStartMistakePractice}
              onExit={() => setActiveLesson(null)}
            />
          </div>
        </div>
      </AppErrorBoundary>
    );
  }

  return (
    <AppErrorBoundary>
      <div className="min-h-screen bg-[#F7F9FA] text-slate-900">
        {/* Responsive 3-Column Desktop Grid (lg: 3 columns) / Single Column on Tablet & Mobile */}
        <div className="max-w-[1440px] mx-auto min-h-screen lg:grid lg:grid-cols-[236px_minmax(0,1fr)_288px] xl:grid-cols-[260px_minmax(0,1fr)_320px]">
          {/* COLUMN 1: Left Desktop Sidebar Navigation */}
          <aside
            aria-label="Desktop sidebar navigation"
            className="hidden lg:flex flex-col justify-between sticky top-0 h-screen bg-white border-r-2 border-slate-200 p-4"
          >
            <div className="space-y-5">
              {/* Brand Header */}
              <div className="flex items-center gap-2.5 px-2 pt-1">
                <LingoSproutLogo size={34} />
                <span className="text-xl font-black tracking-tight text-[#46A302]">
                  LingoSprout
                </span>
              </div>

              {/* Active Track Selector */}
              <button
                type="button"
                onClick={() => {
                  sounds.click();
                  setCourseSwitcherOpen(true);
                }}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-b-4 border-slate-200 flex items-center justify-between gap-2 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl leading-none">{course.flag}</span>
                  <div className="text-left min-w-0">
                    <div className="text-xs font-black text-slate-900 truncate">
                      {course.nativeScript}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 truncate">
                      {isBn ? course.titleBn : course.title}
                    </div>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              {/* 7 Primary Navigation Links */}
              <nav className="space-y-1.5" aria-label="Sidebar links">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        sounds.click();
                        setActiveTab(item.id);
                      }}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-2xl border-2 flex items-center gap-3 text-sm font-black transition-all cursor-pointer ${
                        active
                          ? item.accent
                          : 'border-transparent text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className={`truncate ${isBn ? 'font-bengali' : ''}`}>
                        {isBn ? item.labelBn : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Audio Toggle */}
            <button
              type="button"
              onClick={handleToggleMute}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-extrabold text-slate-700 cursor-pointer"
            >
              <span>{isBn ? 'সাউন্ড ইফেক্ট' : 'Audio Effects'}</span>
              {profile.muted ? (
                <VolumeX className="w-4 h-4 text-slate-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#1CB0F6]" />
              )}
            </button>
          </aside>

          {/* COLUMN 2: Center Main Learning Stage */}
          <main className="min-w-0 flex flex-col min-h-screen bg-[#F7F9FA] lg:border-r lg:border-slate-200/70">
            {/* Mobile & Tablet TopBar (hidden on desktop where Sidebars show stats) */}
            <div className="lg:hidden">
              <TopBar
                profile={profile}
                secondsToNextHeart={secondsToNextHeart}
                heartShakeKey={heartShakeKey}
                onOpenCourseSwitcher={() => setCourseSwitcherOpen(true)}
                onToggleMute={handleToggleMute}
              />
            </div>

            <div className="flex-1 flex flex-col w-full max-w-2xl mx-auto">
              {activeTab === 'learn' && (
                <LessonPath
                  profile={profile}
                  onStartLesson={handleStartLesson}
                  onStartMistakePractice={handleStartMistakePractice}
                />
              )}

              {activeTab === 'stories' && (
                <StoriesView
                  profile={profile}
                  completedStoryIds={completedStories}
                  onCompleteStory={handleCompleteStory}
                />
              )}

              {activeTab === 'xray' && <GrammarXRayView profile={profile} />}

              {activeTab === 'roleplay' && (
                <VoiceRoleplayView
                  profile={profile}
                  onAwardRoleplayXP={awardBonusXP}
                />
              )}

              {activeTab === 'leagues' && (
                <LeaderboardView
                  profile={profile}
                  isGuest={!firebaseUser}
                  onGoogleSignIn={handleGoogleSignIn}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  profile={profile}
                  isGuest={!firebaseUser}
                  onGoogleSignIn={handleGoogleSignIn}
                  onSignOut={handleSignOut}
                  onToggleMute={handleToggleMute}
                  onChangeDailyGoal={(xp) => {
                    setProfile((prev) => {
                      const next = { ...prev, dailyGoal: xp };
                      syncIfSignedIn(next);
                      return next;
                    });
                  }}
                  onStartMistakePractice={handleStartMistakePractice}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  profile={profile}
                  isGuest={!firebaseUser}
                  onToggleMute={handleToggleMute}
                  onToggleNativeLang={(lang) => {
                    setProfile((prev) => {
                      const next = { ...prev, nativeLang: lang };
                      syncIfSignedIn(next);
                      return next;
                    });
                  }}
                  onChangeDailyGoal={(xp) => {
                    setProfile((prev) => {
                      const next = { ...prev, dailyGoal: xp };
                      syncIfSignedIn(next);
                      return next;
                    });
                  }}
                  onOpenCourseSwitcher={() => setCourseSwitcherOpen(true)}
                  onGoogleSignIn={handleGoogleSignIn}
                  onSignOut={handleSignOut}
                  onResetProgress={handleResetProgress}
                />
              )}
            </div>
          </main>

          {/* COLUMN 3: Right Desktop Live Stats & Sponsor Sidebar */}
          <RightStatsSidebar
            profile={profile}
            secondsToNextHeart={secondsToNextHeart}
            onOpenHeartRefill={() => setHeartModalOpen(true)}
            onOpenLeagues={() => setActiveTab('leagues')}
          />
        </div>

        {/* Mobile & Tablet Fixed Bottom Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t-2 border-slate-200 px-2 py-2 grid grid-cols-5 gap-1.5"
        >
          {[
            { id: 'learn' as ActiveTab, label: isBn ? 'পাঠ' : 'Learn', icon: Compass },
            { id: 'stories' as ActiveTab, label: isBn ? 'গল্প' : 'Stories', icon: BookOpenText },
            { id: 'xray' as ActiveTab, label: 'X-Ray', icon: ScanSearch },
            { id: 'roleplay' as ActiveTab, label: isBn ? 'কথা' : 'Voice', icon: Mic },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sounds.click();
                  setMobileMoreOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`min-h-[46px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black transition-all cursor-pointer ${
                  active
                    ? 'bg-[#DDF4FF] border-2 border-[#1CB0F6] text-[#1899D6]'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className={isBn ? 'font-bengali' : ''}>{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              sounds.click();
              setMobileMoreOpen((v) => !v);
            }}
            className={`min-h-[46px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black transition-all cursor-pointer ${
              mobileMoreOpen ||
              activeTab === 'leagues' ||
              activeTab === 'profile' ||
              activeTab === 'settings'
                ? 'bg-[#E9FCD9] border-2 border-[#58CC02] text-[#46A302]'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className={isBn ? 'font-bengali' : ''}>
              {isBn ? 'আরও' : 'More'}
            </span>
          </button>
        </nav>

        {/* Mobile/Tablet Collapsible "More" Drawer */}
        <AnimatePresence>
          {mobileMoreOpen && (
            <div className="lg:hidden fixed inset-0 z-40 flex items-end justify-center">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMoreOpen(false)}
                className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="relative w-full max-w-md bg-white rounded-t-3xl border-t-2 border-slate-200 p-5 pb-24 shadow-2xl space-y-2.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <LingoSproutLogo size={24} />
                    <span className="text-base font-black text-slate-900">
                      LingoSprout
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMoreOpen(false)}
                    className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                    aria-label="Close menu drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {[
                  {
                    id: 'leagues' as ActiveTab,
                    label: isBn ? 'সাপ্তাহিক মেরিট লিগ' : 'Weekly Merit Leagues',
                    icon: Trophy,
                  },
                  {
                    id: 'profile' as ActiveTab,
                    label: isBn ? 'প্রোফাইল ও ভুল অনুশীলন' : 'Profile & Mistakes',
                    icon: UserIcon,
                  },
                  {
                    id: 'settings' as ActiveTab,
                    label: isBn ? 'সেটিংস ও পছন্দ' : 'Settings & Preferences',
                    icon: Settings,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        sounds.click();
                        setActiveTab(item.id);
                        setMobileMoreOpen(false);
                      }}
                      className="w-full min-h-[48px] px-4 py-3 rounded-2xl border-2 border-b-4 border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center gap-3 text-sm font-black text-slate-800 cursor-pointer"
                    >
                      <Icon className="w-5 h-5 text-[#58CC02]" />
                      <span className={isBn ? 'font-bengali' : ''}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Course Switcher Sheet */}
        <CourseSwitcherSheet
          open={courseSwitcherOpen}
          currentCourseId={profile.targetCourseId}
          nativeLang={profile.nativeLang}
          completedLessons={profile.completedLessons}
          onSelectCourse={(courseId) => {
            setProfile((prev) => {
              const next = { ...prev, targetCourseId: courseId };
              syncIfSignedIn(next);
              return next;
            });
          }}
          onToggleNativeLang={(lang) => {
            setProfile((prev) => {
              const next = { ...prev, nativeLang: lang };
              syncIfSignedIn(next);
              return next;
            });
          }}
          onClose={() => setCourseSwitcherOpen(false)}
        />

        {/* Desktop / Dashboard Heart Refill Modal */}
        <OutOfHeartsModal
          open={heartModalOpen}
          secondsToNextHeart={secondsToNextHeart}
          hasSavedMistakes={profile.savedMistakes.length > 0}
          isBn={isBn}
          onRefillOneHeart={() => {
            handleRefillHeart();
            setHeartModalOpen(false);
          }}
          onPracticeMistakes={() => {
            setHeartModalOpen(false);
            handleStartMistakePractice();
          }}
          onQuitToPath={() => setHeartModalOpen(false)}
        />
      </div>
    </AppErrorBoundary>
  );
}
