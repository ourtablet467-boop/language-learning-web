import React, { Component, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Compass, Trophy, User as UserIcon } from 'lucide-react';
import { CourseSwitcherSheet } from './components/CourseSwitcherSheet';
import { ExerciseEngine } from './components/ExerciseEngine';
import { LeaderboardView } from './components/LeaderboardView';
import { LessonComplete } from './components/LessonComplete';
import { LessonPath } from './components/LessonPath';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ProfileView } from './components/ProfileView';
import { TopBar } from './components/TopBar';
import { getUnitsForCourse } from './data/coursesData';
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

type ActiveTab = 'learn' | 'leagues' | 'profile';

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

export default function App() {
  const [profile, setProfile] = useState<LearnerProfile>(loadInitialProfile);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');
  const [courseSwitcherOpen, setCourseSwitcherOpen] = useState(false);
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

  const handleStartLesson = (node: LessonNodeData) => {
    const exercises = getExercisesForLesson(profile.targetCourseId, node.id);
    setLessonSummary(null);
    setActiveLesson({
      lessonId: node.id,
      lessonTitle:
        profile.nativeLang === 'bn' ? node.titleBn : node.title,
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
      const isBn = prev.nativeLang === 'bn';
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
      void isBn;
      return {
        ...prev,
        savedMistakes: [entry, ...prev.savedMistakes].slice(0, 20),
      };
    });
  };

  const handleLessonComplete = (summary: LessonResultSummary) => {
    const today = getTodayDateString();
    const completionKey = `${profile.targetCourseId}:${summary.lessonId}`;
    const isBn = profile.nativeLang === 'bn';
    void isBn;

    setProfile((prev) => {
      const isNewDay = prev.lastResetDate !== today;
      const currentDailyCount = isNewDay ? 0 : prev.dailyXpLessonsCount;
      const currentDailyXP = isNewDay ? 0 : prev.dailyXP;

      // Update streak if first activity today
      let nextStreak = prev.streak;
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.streak + 1;
      }

      const dayIdx = (new Date().getDay() + 1) % 7; // Sat=0 .. Fri=6
      const nextHistory = [...prev.weeklyHistory];
      nextHistory[dayIdx] = true;

      const updatedCompleted =
        !summary.isMistakePractice && !prev.completedLessons.includes(completionKey)
          ? [...prev.completedLessons, completionKey]
          : prev.completedLessons;

      // Clear practiced mistakes on mistake practice completion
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

  const isBn = profile.nativeLang === 'bn';
  const hasAnyUnits = getUnitsForCourse(profile.targetCourseId).length > 0;
  void hasAnyUnits;

  return (
    <AppErrorBoundary>
      <div className="max-w-md mx-auto min-h-screen bg-[#F7F9FA] shadow-2xl border-x border-slate-200/80 flex flex-col relative overflow-x-hidden">
        {!profile.onboarded ? (
          <OnboardingWizard onComplete={handleOnboardingComplete} />
        ) : lessonSummary ? (
          <LessonComplete
            summary={lessonSummary}
            isBn={isBn}
            isGuest={!firebaseUser}
            onGoogleSignIn={handleGoogleSignIn}
            onContinue={() => setLessonSummary(null)}
          />
        ) : activeLesson ? (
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
        ) : (
          <>
            <TopBar
              profile={profile}
              secondsToNextHeart={secondsToNextHeart}
              heartShakeKey={heartShakeKey}
              onOpenCourseSwitcher={() => setCourseSwitcherOpen(true)}
              onToggleMute={handleToggleMute}
            />

            {activeTab === 'learn' && (
              <LessonPath
                profile={profile}
                onStartLesson={handleStartLesson}
                onStartMistakePractice={handleStartMistakePractice}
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

            {/* Sticky Bottom 3-Tab Navigation Bar */}
            <nav
              aria-label="Primary navigation"
              className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 backdrop-blur border-t-2 border-slate-200 px-3 py-2 grid grid-cols-3 gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  sounds.click();
                  setActiveTab('learn');
                }}
                className={`min-h-[46px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black transition-all cursor-pointer ${
                  activeTab === 'learn'
                    ? 'bg-[#DDF4FF] border-2 border-[#1CB0F6] text-[#1899D6]'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Compass className="w-5 h-5" />
                <span className={isBn ? 'font-bengali' : ''}>
                  {isBn ? 'শিখুন' : 'Learn'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.click();
                  setActiveTab('leagues');
                }}
                className={`min-h-[46px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black transition-all cursor-pointer ${
                  activeTab === 'leagues'
                    ? 'bg-[#FFF5D6] border-2 border-[#FFC800] text-amber-700'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Trophy className="w-5 h-5" />
                <span className={isBn ? 'font-bengali' : ''}>
                  {isBn ? 'লিগ' : 'Leagues'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.click();
                  setActiveTab('profile');
                }}
                className={`min-h-[46px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black transition-all cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-[#E9FCD9] border-2 border-[#58CC02] text-[#46A302]'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <UserIcon className="w-5 h-5" />
                <span className={isBn ? 'font-bengali' : ''}>
                  {isBn ? 'প্রোফাইল' : 'Profile'}
                </span>
              </button>
            </nav>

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
          </>
        )}
      </div>
    </AppErrorBoundary>
  );
}
