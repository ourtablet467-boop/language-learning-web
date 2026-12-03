import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import {
  CheckCircle2,
  Flame,
  Heart,
  Turtle,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  CourseId,
  ExerciseItem,
  LessonResultSummary,
  NativeLang,
} from '../types/language';
import {
  CHECK_COOLDOWN_MS,
  computeStudyXP,
  shuffleArray,
} from '../utils/antiCheat';
import { sounds } from '../utils/sounds';
import { speak, stopSpeaking } from '../utils/speech';
import { StudyMascot } from './StudyMascot';
import { AdContainer } from './AdContainer';
import { OutOfHeartsModal } from './OutOfHeartsModal';

interface ExerciseEngineProps {
  courseId: CourseId;
  lessonId: string;
  lessonTitle: string;
  exercises: ExerciseItem[];
  nativeLang: NativeLang;
  hearts: number;
  secondsToNextHeart: number;
  hasSavedMistakes: boolean;
  dailyXpLessonsCount: number;
  isMistakePractice?: boolean;
  onLoseHeart: () => number; // returns updated hearts count
  onRefillHeart: () => void;
  onSaveMistake: (ex: ExerciseItem) => void;
  onComplete: (summary: LessonResultSummary) => void;
  onSwitchToMistakePractice: () => void;
  onExit: () => void;
}

interface BankToken {
  uid: string;
  label: string;
}

export function ExerciseEngine({
  courseId,
  lessonId,
  lessonTitle,
  exercises,
  nativeLang,
  hearts,
  secondsToNextHeart,
  hasSavedMistakes,
  dailyXpLessonsCount,
  isMistakePractice = false,
  onLoseHeart,
  onRefillHeart,
  onSaveMistake,
  onComplete,
  onSwitchToMistakePractice,
  onExit,
}: ExerciseEngineProps) {
  const isBn = nativeLang === 'bn';
  const totalInitial = exercises.length;

  const [queue, setQueue] = useState<ExerciseItem[]>(() => exercises);
  const [missedQueue, setMissedQueue] = useState<ExerciseItem[]>([]);
  const [inReviewPhase, setInReviewPhase] = useState(false);
  const [showReviewTransition, setShowReviewTransition] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  // Interactive State
  const [selectedTokens, setSelectedTokens] = useState<BankToken[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [selectedLeftPairId, setSelectedLeftPairId] = useState<string | null>(null);
  const [selectedRightPairId, setSelectedRightPairId] = useState<string | null>(null);
  const [mismatchPairIds, setMismatchPairIds] = useState<string[]>([]);

  // Feedback & Guard State
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<'normal' | 'slow' | null>(null);
  const [checkLocked, setCheckLocked] = useState(true);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [outOfHeartsOpen, setOutOfHeartsOpen] = useState(hearts <= 0);
  const [honeypotValue, setHoneypotValue] = useState('');
  const [untrustedDetected, setUntrustedDetected] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const currentExercise = queue[currentIdx];

  // Dynamic shuffled word bank & options per exercise load (Anti-Bot Shield)
  const shuffledBankTokens = useMemo<BankToken[]>(() => {
    if (!currentExercise || currentExercise.mode !== 'sentence_builder') return [];
    const raw = [
      ...(currentExercise.wordTokens || []),
      ...(currentExercise.distractorTokens || []),
    ];
    return shuffleArray(
      raw.map((label, idx) => ({
        uid: `${currentExercise.id}-tok-${idx}-${label}`,
        label,
      }))
    );
  }, [currentExercise]);

  const shuffledOptions = useMemo<string[]>(() => {
    if (!currentExercise?.options) return [];
    return shuffleArray(currentExercise.options);
  }, [currentExercise]);

  const shuffledLeftPairs = useMemo(() => {
    if (!currentExercise?.pairs) return [];
    return shuffleArray(currentExercise.pairs);
  }, [currentExercise]);

  const shuffledRightPairs = useMemo(() => {
    if (!currentExercise?.pairs) return [];
    return shuffleArray(currentExercise.pairs);
  }, [currentExercise]);

  // Reset per-exercise state + 1.2s anti-speed-tap check cooldown
  useEffect(() => {
    if (!currentExercise) return;
    setSelectedTokens([]);
    setSelectedOption(null);
    setMatchedPairIds([]);
    setSelectedLeftPairId(null);
    setSelectedRightPairId(null);
    setMismatchPairIds([]);
    setFeedback(null);
    setCheckLocked(true);

    const timer = window.setTimeout(() => {
      setCheckLocked(false);
    }, CHECK_COOLDOWN_MS);

    if (currentExercise.mode === 'listening_challenge') {
      speak(
        currentExercise.speechText,
        currentExercise.speechLocale,
        'normal',
        () => setIsSpeaking('normal'),
        () => setIsSpeaking(null)
      );
    }

    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [currentExercise]);

  useEffect(() => {
    if (hearts <= 0) {
      setOutOfHeartsOpen(true);
    }
  }, [hearts]);

  const playAudio = (speed: 'normal' | 'slow') => {
    if (!currentExercise) return;
    sounds.click();
    speak(
      currentExercise.speechText,
      currentExercise.speechLocale,
      speed,
      () => setIsSpeaking(speed),
      () => setIsSpeaking(null)
    );
  };

  const handleTokenTap = (token: BankToken, fromAnswer: boolean) => {
    if (feedback) return;
    sounds.click();
    if (fromAnswer) {
      setSelectedTokens((prev) => prev.filter((t) => t.uid !== token.uid));
    } else {
      setSelectedTokens((prev) => [...prev, token]);
    }
  };

  const handlePairTap = (side: 'left' | 'right', pairId: string) => {
    if (feedback || matchedPairIds.includes(pairId)) return;
    sounds.click();

    const nextLeft = side === 'left' ? pairId : selectedLeftPairId;
    const nextRight = side === 'right' ? pairId : selectedRightPairId;

    if (side === 'left') setSelectedLeftPairId(pairId);
    if (side === 'right') setSelectedRightPairId(pairId);

    if (nextLeft && nextRight) {
      if (nextLeft === nextRight) {
        sounds.pop();
        const updatedMatched = [...matchedPairIds, nextLeft];
        setMatchedPairIds(updatedMatched);
        setSelectedLeftPairId(null);
        setSelectedRightPairId(null);

        if (
          currentExercise?.pairs &&
          updatedMatched.length === currentExercise.pairs.length
        ) {
          // Auto-complete match_pairs card
          setTimeout(() => {
            handleCorrectOutcome();
          }, 260);
        }
      } else {
        sounds.incorrect();
        setMismatchPairIds([nextLeft, nextRight]);
        setSelectedLeftPairId(null);
        setSelectedRightPairId(null);
        setTimeout(() => {
          setMismatchPairIds([]);
        }, 480);
      }
    }
  };

  const handleCorrectOutcome = () => {
    sounds.correct();
    setFeedback('correct');
    const nextCombo = comboCount + 1;
    setComboCount(nextCombo);
    setMaxCombo((prev) => Math.max(prev, nextCombo));
    if (!inReviewPhase) {
      setFirstTryCorrectCount((prev) => prev + 1);
    }
    setCompletedCount((prev) => prev + 1);
  };

  const handleIncorrectOutcome = () => {
    sounds.incorrect();
    setFeedback('incorrect');
    setComboCount(0);
    onSaveMistake(currentExercise);
    setMissedQueue((prev) => {
      if (prev.some((m) => m.id === currentExercise.id)) return prev;
      return [...prev, currentExercise];
    });
    const remaining = onLoseHeart();
    if (remaining <= 0) {
      setTimeout(() => setOutOfHeartsOpen(true), 550);
    }
  };

  const handleCheck = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!currentExercise || feedback || checkLocked) return;
    if (!e.isTrusted) {
      setUntrustedDetected(true);
    }

    let isCorrect = false;
    if (currentExercise.mode === 'sentence_builder') {
      const built = selectedTokens.map((t) => t.label).join(' ').trim();
      isCorrect = built === currentExercise.correctAnswer.trim();
    } else if (
      currentExercise.mode === 'listening_challenge' ||
      currentExercise.mode === 'contextual_quiz'
    ) {
      isCorrect = selectedOption === currentExercise.correctAnswer;
    }

    if (isCorrect) {
      handleCorrectOutcome();
    } else {
      handleIncorrectOutcome();
    }
  };

  const handleContinue = () => {
    sounds.softTransition();
    setFeedback(null);

    if (currentIdx + 1 < queue.length) {
      setCurrentIdx((prev) => prev + 1);
      return;
    }

    // End of current queue: enter Mistake Review Loop if missed items remain
    if (missedQueue.length > 0 && !inReviewPhase) {
      setInReviewPhase(true);
      setShowReviewTransition(true);
      setQueue(missedQueue);
      setMissedQueue([]);
      setCurrentIdx(0);
      return;
    }

    // Check if any missed items still remained during review phase
    if (missedQueue.length > 0 && inReviewPhase) {
      setQueue(missedQueue);
      setMissedQueue([]);
      setCurrentIdx(0);
      return;
    }

    // Finish Lesson!
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startTimeRef.current) / 1000)
    );
    const accuracy = Math.min(
      100,
      Math.round((firstTryCorrectCount / Math.max(1, totalInitial)) * 100)
    );
    const xpCalc = computeStudyXP({
      durationSeconds,
      accuracy,
      maxCombo,
      dailyXpLessonsCount,
      isHoneypotTriggered: honeypotValue.trim().length > 0,
      isUntrustedEvent: untrustedDetected,
      isMistakePractice,
    });

    onComplete({
      lessonId,
      lessonTitle,
      xpAwarded: xpCalc.xpAwarded,
      baseXP: xpCalc.baseXP,
      comboBonusXP: xpCalc.comboBonusXP,
      accuracy,
      durationSeconds,
      maxCombo,
      isSpeedFlagged: xpCalc.isSpeedFlagged,
      isCapReached: xpCalc.isCapReached,
      isMistakePractice,
    });
  };

  const canCheck = useMemo(() => {
    if (!currentExercise || checkLocked || feedback) return false;
    if (currentExercise.mode === 'sentence_builder') {
      return selectedTokens.length > 0;
    }
    if (
      currentExercise.mode === 'listening_challenge' ||
      currentExercise.mode === 'contextual_quiz'
    ) {
      return selectedOption !== null;
    }
    return false;
  }, [currentExercise, checkLocked, feedback, selectedTokens, selectedOption]);

  const progressPct = Math.min(
    100,
    Math.round((completedCount / Math.max(1, totalInitial)) * 100)
  );

  if (!currentExercise) return null;

  const availableBankTokens = shuffledBankTokens.filter(
    (bt) => !selectedTokens.some((st) => st.uid === bt.uid)
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#F7F9FA] relative">
      {/* Invisible Anti-Bot Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypotValue}
        onChange={(e) => setHoneypotValue(e.target.value)}
        className="absolute -left-[9999px] opacity-0 w-px h-px pointer-events-none"
      />

      {/* Top Lesson HUD */}
      <header className="px-4 py-3.5 bg-white border-b-2 border-slate-200 flex items-center gap-3 sticky top-0 z-20">
        <button
          type="button"
          onClick={() => {
            sounds.click();
            setConfirmQuit(true);
          }}
          className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
          aria-label="Close lesson"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Segmented Progress Bar with Shimmer */}
        <div className="flex-1 h-4 bg-slate-200 rounded-full overflow-hidden p-0.5 relative">
          <motion.div
            className="h-full bg-[#58CC02] rounded-full relative overflow-hidden"
            animate={{ width: `${Math.max(8, progressPct)}%` }}
            transition={{ type: 'spring', stiffness: 210, damping: 24 }}
          >
            <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer" />
          </motion.div>
        </div>

        {/* Combo Fire Badge when >= 3 */}
        <AnimatePresence>
          {comboCount >= 3 && (
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className="px-2 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-black flex items-center gap-1 shrink-0 tabular-nums"
            >
              <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
              <span>
                {comboCount}x{comboCount >= 5 ? '!' : ''}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live 5-Heart Counter */}
        <div className="flex items-center gap-1 text-[#FF4B4B] font-black text-sm tabular-nums shrink-0">
          <Heart className="w-5 h-5 fill-[#FF4B4B] text-[#FF4B4B]" />
          <span>{hearts}</span>
        </div>
      </header>

      {/* Mistake Review Transition Banner */}
      {showReviewTransition ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <StudyMascot mood="thinking" size={110} />
          <h2 className={`text-xl font-black text-slate-900 mt-4 ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? 'চলুন ভুল হওয়া অনুশীলনগুলো আবার দেখি!'
              : "Let's review the exercises you missed!"}
          </h2>
          <p className={`text-sm font-bold text-slate-500 mt-2 max-w-xs ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? `আরও ${queue.length}টি অনুশীলন সঠিক করলে এই পাঠ সম্পন্ন হবে।`
              : `Master ${queue.length} missed ${queue.length === 1 ? 'exercise' : 'exercises'} to finish strong.`}
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              sounds.pop();
              setShowReviewTransition(false);
            }}
            className="mt-6 w-full max-w-xs py-3.5 px-6 rounded-2xl border-b-4 bg-[#1CB0F6] hover:bg-[#1899D6] border-[#1899D6] text-white font-extrabold text-base active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
          >
            {isBn ? 'রিভিউ শুরু করুন' : 'START REVIEW'}
          </motion.button>
        </div>
      ) : (
        /* Exercise Stage */
        <main className="flex-1 flex flex-col justify-between px-4 pt-5 pb-6 overflow-y-auto">
          <div>
            {/* Exercise Mode Header */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#1CB0F6] tracking-wide">
                {inReviewPhase
                  ? isBn
                    ? 'ভুল সংশোধন রিভিউ'
                    : 'Mistake Review'
                  : `${currentIdx + 1} / ${queue.length}`}
              </span>
              {currentExercise.transliteration && (
                <span className="text-xs font-bold text-slate-400">
                  {currentExercise.transliteration}
                </span>
              )}
            </div>

            <h2 className={`text-lg font-black text-slate-900 mb-4 leading-snug ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? currentExercise.promptBn : currentExercise.promptEn}
            </h2>

            {/* MODE A: Sentence Builder */}
            {currentExercise.mode === 'sentence_builder' && (
              <LayoutGroup id={currentExercise.id}>
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => playAudio('normal')}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-2xl border-2 border-b-4 flex items-center gap-2 font-extrabold text-xs active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer ${
                        isSpeaking === 'normal'
                          ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                          : 'bg-white border-slate-200 text-[#1CB0F6]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{isBn ? 'শুনুন' : 'Listen'}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => playAudio('slow')}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-2xl border-2 border-b-4 flex items-center gap-2 font-extrabold text-xs active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer ${
                        isSpeaking === 'slow'
                          ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                      aria-label="Slow clear speed audio"
                    >
                      <Turtle className="w-4 h-4" />
                      <span>{isBn ? 'ধীরে' : 'Slow'}</span>
                    </motion.button>
                  </div>

                  {/* Answer Line */}
                  <div className="min-h-[88px] p-3 rounded-2xl bg-white border-2 border-slate-200 mb-5 flex flex-wrap gap-2 items-start content-start">
                    {selectedTokens.length === 0 ? (
                      <span className={`text-xs font-bold text-slate-400 m-auto py-4 ${isBn ? 'font-bengali' : ''}`}>
                        {isBn
                          ? 'নিচের শব্দগুলোতে ট্যাপ করে বাক্য তৈরি করুন'
                          : 'Tap word tiles below to build the answer'}
                      </span>
                    ) : (
                      selectedTokens.map((tok) => (
                        <motion.button
                          key={tok.uid}
                          layoutId={tok.uid}
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleTokenTap(tok, true)}
                          className="min-h-[42px] bg-white border-2 border-b-4 border-[#1CB0F6] text-slate-900 rounded-xl px-3.5 py-2 text-sm font-extrabold active:border-b-0 active:translate-y-[2px] cursor-pointer"
                        >
                          {tok.label}
                        </motion.button>
                      ))
                    )}
                  </div>

                  {/* Word Bank */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {availableBankTokens.map((tok) => (
                      <motion.button
                        key={tok.uid}
                        layoutId={tok.uid}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleTokenTap(tok, false)}
                        className="min-h-[42px] bg-white border-2 border-b-4 border-slate-200 hover:border-slate-300 text-slate-800 rounded-xl px-3.5 py-2 text-sm font-extrabold active:border-b-0 active:translate-y-[2px] cursor-pointer"
                      >
                        {tok.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </LayoutGroup>
            )}

            {/* MODE B: Listening Challenge */}
            {currentExercise.mode === 'listening_challenge' && (
              <div>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => playAudio('normal')}
                    className={`p-4 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-2 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer ${
                      isSpeaking === 'normal'
                        ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                        : 'bg-white border-slate-200 text-[#1CB0F6]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Volume2 className="w-6 h-6" />
                      {isSpeaking === 'normal' && (
                        <div className="flex items-end gap-0.5 h-4">
                          <span className="w-1 bg-white rounded-full animate-bounce h-3" />
                          <span className="w-1 bg-white rounded-full animate-bounce h-4" />
                          <span className="w-1 bg-white rounded-full animate-bounce h-2" />
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-black">
                      {isBn ? 'স্বাভাবিক গতি (1.0x)' : 'Normal (1.0x)'}
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => playAudio('slow')}
                    className={`p-4 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-2 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer ${
                      isSpeaking === 'slow'
                        ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Turtle className="w-6 h-6" />
                      {isSpeaking === 'slow' && (
                        <div className="flex items-end gap-0.5 h-4">
                          <span className="w-1 bg-white rounded-full animate-bounce h-2.5" />
                          <span className="w-1 bg-white rounded-full animate-bounce h-4" />
                          <span className="w-1 bg-white rounded-full animate-bounce h-2" />
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-black">
                      {isBn ? 'ধীর স্পষ্ট গতি (0.65x)' : 'Slow Clear (0.65x)'}
                    </span>
                  </motion.button>
                </div>

                <div className="space-y-2.5">
                  {shuffledOptions.map((opt, idx) => {
                    const selected = selectedOption === opt;
                    return (
                      <motion.button
                        key={opt}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          if (feedback) return;
                          sounds.click();
                          setSelectedOption(opt);
                        }}
                        className={`w-full p-3.5 rounded-2xl border-2 border-b-4 flex items-center gap-3 text-left transition-all active:border-b-0 active:translate-y-[2px] cursor-pointer ${
                          selected
                            ? 'bg-[#DDF4FF] border-[#1CB0F6] text-slate-900'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-black text-slate-500 shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-extrabold">{opt}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MODE C: Match Pairs */}
            {currentExercise.mode === 'match_pairs' && (
              <div>
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 mb-3 tabular-nums">
                  <span className={isBn ? 'font-bengali' : ''}>
                    {isBn ? 'প্রতিটি জোড়া মিলিয়ে ট্যাপ করুন' : 'Select one from each column'}
                  </span>
                  <span className="text-[#46A302]">
                    {matchedPairIds.length} / {currentExercise.pairs?.length || 4}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2.5">
                    {shuffledLeftPairs.map((pair) => {
                      const matched = matchedPairIds.includes(pair.id);
                      const selected = selectedLeftPairId === pair.id;
                      const mismatch = mismatchPairIds.includes(pair.id);
                      return (
                        <motion.button
                          key={`L-${pair.id}`}
                          type="button"
                          whileTap={matched ? undefined : { scale: 0.96 }}
                          animate={
                            mismatch ? { x: [0, -6, 6, -4, 4, 0] } : undefined
                          }
                          transition={{ duration: 0.35 }}
                          disabled={matched}
                          onClick={() => handlePairTap('left', pair.id)}
                          className={`w-full min-h-[58px] p-3 rounded-2xl border-2 border-b-4 text-sm font-extrabold transition-all cursor-pointer ${
                            matched
                              ? 'bg-[#D7FFB8] border-[#58CC02] text-[#46A302] opacity-70 cursor-default'
                              : mismatch
                              ? 'bg-[#FFDFE0] border-[#FF4B4B] text-[#D33131]'
                              : selected
                              ? 'bg-[#DDF4FF] border-[#1CB0F6] text-slate-900'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800 active:border-b-0 active:translate-y-[2px]'
                          }`}
                        >
                          {pair.target}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    {shuffledRightPairs.map((pair) => {
                      const matched = matchedPairIds.includes(pair.id);
                      const selected = selectedRightPairId === pair.id;
                      const mismatch = mismatchPairIds.includes(pair.id);
                      return (
                        <motion.button
                          key={`R-${pair.id}`}
                          type="button"
                          whileTap={matched ? undefined : { scale: 0.96 }}
                          animate={
                            mismatch ? { x: [0, -6, 6, -4, 4, 0] } : undefined
                          }
                          transition={{ duration: 0.35 }}
                          disabled={matched}
                          onClick={() => handlePairTap('right', pair.id)}
                          className={`w-full min-h-[58px] p-3 rounded-2xl border-2 border-b-4 text-sm font-extrabold transition-all cursor-pointer ${
                            matched
                              ? 'bg-[#D7FFB8] border-[#58CC02] text-[#46A302] opacity-70 cursor-default'
                              : mismatch
                              ? 'bg-[#FFDFE0] border-[#FF4B4B] text-[#D33131]'
                              : selected
                              ? 'bg-[#DDF4FF] border-[#1CB0F6] text-slate-900'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800 active:border-b-0 active:translate-y-[2px]'
                          }`}
                        >
                          {pair.native}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* MODE D: Contextual Quiz / Fill-in-the-Blank */}
            {currentExercise.mode === 'contextual_quiz' && (
              <div>
                <div className="bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-4 mb-4 flex items-center justify-between gap-3">
                  <p className="text-base font-black text-slate-900 leading-relaxed">
                    {(currentExercise.blankSentence || '').split('____').map((part, idx, arr) => (
                      <span key={idx}>
                        {part}
                        {idx < arr.length - 1 && (
                          <span
                            className={`inline-block min-w-[68px] mx-1 px-2.5 py-0.5 rounded-lg border-b-2 text-center transition-colors ${
                              selectedOption
                                ? 'bg-[#DDF4FF] border-[#1CB0F6] text-[#1899D6]'
                                : 'bg-slate-100 border-slate-300 text-slate-400'
                            }`}
                          >
                            {selectedOption || '____'}
                          </span>
                        )}
                      </span>
                    ))}
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => playAudio('normal')}
                    className="w-11 h-11 rounded-xl bg-sky-50 border-2 border-b-4 border-sky-200 flex items-center justify-center text-[#1CB0F6] shrink-0 active:border-b-0 active:translate-y-[2px] cursor-pointer"
                    aria-label="Pronounce sentence"
                  >
                    <Volume2 className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {shuffledOptions.map((opt, idx) => {
                    const selected = selectedOption === opt;
                    const letters = ['A', 'B', 'C', 'D'];
                    return (
                      <motion.button
                        key={opt}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          if (feedback) return;
                          sounds.click();
                          setSelectedOption(opt);
                        }}
                        className={`min-h-[60px] p-3.5 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 text-left transition-all active:border-b-0 active:translate-y-[2px] cursor-pointer ${
                          selected
                            ? 'bg-[#DDF4FF] border-[#1CB0F6] text-slate-900'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-slate-100 text-[11px] font-black text-slate-500 flex items-center justify-center shrink-0">
                          {letters[idx] || idx + 1}
                        </span>
                        <span className="text-sm font-extrabold truncate">{opt}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Check Action & AdSense Safe Banner */}
          <div className={`pt-5 ${feedback ? 'pb-40' : ''}`}>
            {currentExercise.mode !== 'match_pairs' && !feedback && (
              <motion.button
                type="button"
                whileTap={canCheck ? { scale: 0.97 } : undefined}
                disabled={!canCheck}
                onClick={handleCheck}
                className={`w-full py-3.5 px-6 rounded-2xl border-b-4 font-extrabold text-base tracking-wide transition-all duration-100 select-none ${
                  canCheck
                    ? 'bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white active:border-b-0 active:translate-y-[3px] cursor-pointer'
                    : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isBn ? 'যাচাই করুন' : 'CHECK'}
              </motion.button>
            )}

            {!feedback && (
              <AdContainer slotId="adsense-lesson-bottom" className="mt-6 mb-0" />
            )}
          </div>
        </main>
      )}

      {/* Duolingo Slide-Up Feedback Drawer */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 p-5 border-t-2 shadow-2xl ${
              feedback === 'correct'
                ? 'bg-[#D7FFB8] border-[#58CC02] text-[#46A302]'
                : 'bg-[#FFDFE0] border-[#FF4B4B] text-[#D33131]'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              <StudyMascot
                mood={feedback === 'correct' ? 'cheering' : 'thinking'}
                size={60}
                className="shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-base font-black">
                  {feedback === 'correct' ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span className={isBn ? 'font-bengali' : ''}>
                        {isBn ? 'চমৎকার! সঠিক উত্তর' : 'Nicely done!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 shrink-0" />
                      <span className={isBn ? 'font-bengali' : ''}>
                        {isBn ? 'সঠিক উত্তর:' : 'Correct solution:'}
                      </span>
                    </>
                  )}
                </div>

                {feedback === 'incorrect' && (
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5 break-words">
                    {currentExercise.correctAnswer}
                  </p>
                )}
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleContinue}
              className={`w-full py-3.5 px-6 rounded-2xl border-b-4 font-extrabold text-base active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer ${
                feedback === 'correct'
                  ? 'bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white'
                  : 'bg-[#FF4B4B] hover:bg-[#E03E3E] border-[#D33131] text-white'
              }`}
            >
              {feedback === 'correct'
                ? isBn
                  ? 'পরবর্তী'
                  : 'CONTINUE'
                : isBn
                ? 'বুঝেছি'
                : 'GOT IT'}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quit Confirmation Modal */}
      <AnimatePresence>
        {confirmQuit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setConfirmQuit(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative w-full max-w-sm bg-white rounded-3xl border-2 border-b-4 border-slate-200 p-5 text-center shadow-2xl"
            >
              <StudyMascot mood="thinking" size={76} />
              <h3 className={`text-lg font-black text-slate-900 mt-3 ${isBn ? 'font-bengali' : ''}`}>
                {isBn
                  ? 'পাঠ থেকে বের হতে চান?'
                  : 'Quit lesson? Progress will be lost'}
              </h3>
              <p className={`text-xs font-bold text-slate-500 mt-1 mb-5 ${isBn ? 'font-bengali' : ''}`}>
                {isBn
                  ? 'এখন বের হলে এই পাঠের অর্জিত অগ্রগতি সংরক্ষিত হবে না।'
                  : 'Keep going—you are building real fluency!'}
              </p>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sounds.click();
                    setConfirmQuit(false);
                  }}
                  className="w-full py-3 rounded-2xl border-b-4 bg-[#1CB0F6] border-[#1899D6] text-white font-extrabold text-sm cursor-pointer"
                >
                  {isBn ? 'শেখা চালিয়ে যান' : 'KEEP LEARNING'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    sounds.click();
                    onExit();
                  }}
                  className="w-full py-3 rounded-2xl text-[#FF4B4B] font-extrabold text-sm hover:bg-red-50 cursor-pointer"
                >
                  {isBn ? 'পাঠ শেষ করুন' : 'QUIT LESSON'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Out of Hearts Modal */}
      <OutOfHeartsModal
        open={outOfHeartsOpen}
        secondsToNextHeart={secondsToNextHeart}
        hasSavedMistakes={hasSavedMistakes}
        isBn={isBn}
        onRefillOneHeart={() => {
          onRefillHeart();
          setOutOfHeartsOpen(false);
        }}
        onPracticeMistakes={() => {
          setOutOfHeartsOpen(false);
          onSwitchToMistakePractice();
        }}
        onQuitToPath={() => {
          setOutOfHeartsOpen(false);
          onExit();
        }}
      />
    </div>
  );
}
