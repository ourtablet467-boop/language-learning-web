import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { getCourseById } from '../data/coursesData';
import {
  getStoriesForCourse,
  InteractiveStory,
} from '../data/storiesAndGrammarData';
import { LearnerProfile } from '../types/language';
import { sounds } from '../utils/sounds';
import { speak } from '../utils/speech';
import { CelebrationBurst, StudyMascot } from './StudyMascot';

interface StoriesViewProps {
  profile: LearnerProfile;
  completedStoryIds: string[];
  onCompleteStory: (storyId: string, xpReward: number) => void;
}

export function StoriesView({
  profile,
  completedStoryIds,
  onCompleteStory,
}: StoriesViewProps) {
  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);
  const stories = getStoriesForCourse(profile.targetCourseId);

  const [activeStory, setActiveStory] = useState<InteractiveStory | null>(null);
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [showTranslations, setShowTranslations] = useState<boolean>(true);
  const [answeredQuestions, setAnsweredQuestions] = useState<
    Record<string, number>
  >({});
  const [storyFinished, setStoryFinished] = useState<boolean>(false);

  const openStory = (story: InteractiveStory) => {
    sounds.pop();
    setActiveStory(story);
    setRevealedCount(1);
    setAnsweredQuestions({});
    setStoryFinished(false);
    const first = story.lines[0];
    if (first) {
      speak(first.targetText, course.speechLocale, 'normal');
    }
  };

  if (!activeStory) {
    return (
      <div className="flex-1 overflow-y-auto pb-28 lg:pb-10 px-4 pt-5">
        <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5 mb-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#1CB0F6]">
              {course.flag} {course.nativeScript} · {isBn ? 'ইন্টারঅ্যাক্টিভ গল্প' : 'Interactive Stories'}
            </div>
            <h1 className={`text-xl font-black text-slate-900 mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'গল্পের মাধ্যমে ভাষা শিখুন' : 'Learn Through Living Stories'}
            </h1>
            <p className={`text-xs font-bold text-slate-500 mt-1 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'বাস্তব সংলাপ শুনুন, শব্দের অর্থ জানুন এবং কুইজের উত্তর দিয়ে Study XP অর্জন করুন।'
                : 'Listen line by line, tap key phrases, and answer live story checks for Study XP.'}
            </p>
          </div>
          <StudyMascot mood="happy" size={76} className="shrink-0" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {stories.map((story) => {
            const done = completedStoryIds.includes(story.id);
            return (
              <motion.button
                key={story.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => openStory(story)}
                className="bg-white border-2 border-b-4 border-slate-200 hover:border-[#1CB0F6] rounded-3xl p-4 text-left flex flex-col justify-between gap-3 transition-colors active:border-b-0 active:translate-y-[3px] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#DDF4FF] border border-sky-200 flex items-center justify-center text-2xl shrink-0">
                    {story.icon}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-black tabular-nums">
                    <span className="text-slate-500">CEFR {story.cefr}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-600">+{story.xpReward} XP</span>
                  </div>
                </div>

                <div>
                  <h2 className={`text-base font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? story.titleBn : story.title}
                  </h2>
                  <p className={`text-xs font-bold text-slate-500 mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? story.subtitleBn : story.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-extrabold text-[#1CB0F6] flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {story.lines.length} {isBn ? 'টি সংলাপ' : 'scenes'}
                  </span>
                  {done ? (
                    <span className="text-xs font-black text-[#46A302] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      {isBn ? 'সম্পন্ন' : 'Completed'}
                    </span>
                  ) : (
                    <span className="text-xs font-black text-slate-700">
                      {isBn ? 'পড়ুন →' : 'Read Story →'}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  const currentLine = activeStory.lines[revealedCount - 1];
  const pendingQuestion = currentLine?.questionAfter;
  const questionAnswered =
    !pendingQuestion || answeredQuestions[currentLine.id] !== undefined;
  const isLastLine = revealedCount >= activeStory.lines.length;

  const handleNextScene = () => {
    if (!questionAnswered) return;
    sounds.pop();
    if (isLastLine) {
      sounds.levelUp();
      setStoryFinished(true);
      onCompleteStory(activeStory.id, activeStory.xpReward);
    } else {
      const nextIdx = revealedCount + 1;
      setRevealedCount(nextIdx);
      const nextLine = activeStory.lines[nextIdx - 1];
      if (nextLine) {
        speak(nextLine.targetText, course.speechLocale, 'normal');
      }
    }
  };

  if (storyFinished) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 text-center">
        <div className="relative flex items-center justify-center mb-2">
          <CelebrationBurst size={132} />
          <div className="absolute">
            <StudyMascot mood="cheering" size={88} />
          </div>
        </div>
        <h2 className={`text-2xl font-black text-[#46A302] mt-2 ${isBn ? 'font-bengali' : ''}`}>
          {isBn ? 'গল্প পড়া সম্পন্ন!' : 'Story Complete!'}
        </h2>
        <p className={`text-sm font-bold text-slate-600 mt-1 ${isBn ? 'font-bengali' : ''}`}>
          {isBn ? activeStory.titleBn : activeStory.title}
        </p>

        <div className="mt-5 px-6 py-4 rounded-2xl bg-[#FFC800] border-2 border-b-4 border-[#E5A400] text-slate-900 flex items-center gap-2 font-black text-lg tabular-nums">
          <Zap className="w-5 h-5 fill-slate-900" />
          +{activeStory.xpReward} Study XP
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sounds.click();
            setActiveStory(null);
          }}
          className="mt-6 px-8 py-3.5 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white font-extrabold text-sm active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
        >
          {isBn ? 'সব গল্পে ফিরে যান' : 'Back to Stories'}
        </motion.button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-28 lg:pb-10 px-4 pt-4">
      {/* Story Top Bar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={() => {
            sounds.click();
            setActiveStory(null);
          }}
          className="min-h-[44px] px-3 rounded-2xl bg-white border-2 border-b-4 border-slate-200 flex items-center gap-1.5 text-slate-700 font-extrabold text-xs active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isBn ? 'ফিরে যান' : 'Stories'}</span>
        </button>

        <div className="text-center min-w-0">
          <div className={`text-sm font-black text-slate-900 truncate ${isBn ? 'font-bengali' : ''}`}>
            {activeStory.icon} {isBn ? activeStory.titleBn : activeStory.title}
          </div>
          <div className="text-[11px] font-bold text-slate-500 tabular-nums">
            Scene {revealedCount} / {activeStory.lines.length}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sounds.click();
            setShowTranslations((v) => !v);
          }}
          className="min-h-[44px] px-3 rounded-2xl bg-white border-2 border-slate-200 flex items-center gap-1.5 text-xs font-extrabold text-slate-700 cursor-pointer"
          aria-label="Toggle translations"
        >
          {showTranslations ? <Eye className="w-4 h-4 text-[#1CB0F6]" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
          <span className="hidden sm:inline">
            {showTranslations ? (isBn ? 'অর্থ চালু' : 'Meaning On') : (isBn ? 'অর্থ বন্ধ' : 'Hidden')}
          </span>
        </button>
      </div>

      {/* Dialogue Stream */}
      <div className="space-y-4">
        {activeStory.lines.slice(0, revealedCount).map((line) => {
          const selectedOpt = answeredQuestions[line.id];
          const q = line.questionAfter;

          return (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div
                className={`flex items-start gap-3 ${
                  line.isUserSide ? 'flex-row-reverse' : ''
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center text-xl shrink-0">
                  {line.speakerAvatar}
                </div>

                <div
                  className={`flex-1 bg-white border-2 border-b-4 rounded-2xl p-4 ${
                    line.isUserSide ? 'border-sky-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-black text-slate-500">
                      {line.speaker}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speak(line.targetText, course.speechLocale, 'normal')}
                        className="w-8 h-8 rounded-xl bg-[#DDF4FF] hover:bg-sky-200 text-[#1899D6] flex items-center justify-center cursor-pointer"
                        aria-label="Listen at normal speed"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speak(line.targetText, course.speechLocale, 'slow')}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs flex items-center justify-center cursor-pointer"
                        aria-label="Listen slowly"
                        title="Slow audio"
                      >
                        🐢
                      </button>
                    </div>
                  </div>

                  <p className="text-base font-black text-slate-900 leading-relaxed">
                    {line.targetText}
                  </p>

                  {line.transliteration && (
                    <p className="text-xs font-bold text-[#1CB0F6] mt-1">
                      {line.transliteration}
                    </p>
                  )}

                  <AnimatePresence>
                    {showTranslations && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`text-xs font-bold text-slate-500 mt-2 pt-2 border-t border-slate-100 ${
                          isBn ? 'font-bengali' : ''
                        }`}
                      >
                        {isBn ? line.translationBn : line.translationEn}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {line.keyWords.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-bold text-slate-600">
                      {line.keyWords.map((kw) => (
                        <button
                          key={kw.word}
                          type="button"
                          onClick={() => speak(kw.word, course.speechLocale, 'normal')}
                          className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#58CC02] transition-colors cursor-pointer"
                        >
                          <span className="font-black text-slate-800">{kw.word}</span>
                          {' = '}
                          <span className={isBn ? 'font-bengali' : ''}>
                            {isBn ? kw.meaningBn : kw.meaningEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Mid-story comprehension check */}
              {q && (
                <div className="bg-[#FFFDF5] border-2 border-b-4 border-amber-200 rounded-2xl p-4">
                  <div className="flex items-center gap-1.5 text-xs font-black text-amber-700 mb-2">
                    <Sparkles className="w-4 h-4" />
                    <span>{isBn ? 'গল্পের প্রশ্ন' : 'Quick Story Check'}</span>
                  </div>
                  <p className={`text-sm font-black text-slate-900 mb-3 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? q.promptBn : q.promptEn}
                  </p>
                  <div className="space-y-2">
                    {(isBn ? q.optionsBn : q.optionsEn).map((opt, idx) => {
                      const picked = selectedOpt === idx;
                      const isCorrect = idx === q.correctIndex;
                      const showResult = selectedOpt !== undefined;

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={showResult}
                          onClick={() => {
                            if (idx === q.correctIndex) {
                              sounds.correct();
                            } else {
                              sounds.incorrect();
                            }
                            setAnsweredQuestions((prev) => ({
                              ...prev,
                              [line.id]: idx,
                            }));
                          }}
                          className={`w-full p-3 rounded-xl border-2 text-left text-xs font-extrabold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            showResult && isCorrect
                              ? 'bg-[#E9FCD9] border-[#58CC02] text-[#46A302]'
                              : showResult && picked && !isCorrect
                              ? 'bg-red-50 border-[#FF4B4B] text-[#D33131]'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                          } ${isBn ? 'font-bengali' : ''}`}
                        >
                          <span>{opt}</span>
                          {showResult && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          {showResult && picked && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {selectedOpt !== undefined && (
                    <p className={`text-xs font-bold text-slate-600 mt-2.5 ${isBn ? 'font-bengali' : ''}`}>
                      {isBn ? q.explanationBn : q.explanationEn}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Continue Button */}
      <div className="mt-6">
        <motion.button
          type="button"
          disabled={!questionAnswered}
          whileTap={questionAnswered ? { scale: 0.97 } : undefined}
          onClick={handleNextScene}
          className={`w-full py-3.5 px-6 rounded-2xl border-b-4 font-extrabold text-sm transition-all cursor-pointer ${
            questionAnswered
              ? 'bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white active:border-b-0 active:translate-y-[3px]'
              : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isLastLine
            ? isBn
              ? `গল্প সম্পন্ন করুন (+${activeStory.xpReward} XP)`
              : `FINISH STORY (+${activeStory.xpReward} XP)`
            : isBn
            ? 'পরবর্তী সংলাপ'
            : 'CONTINUE STORY'}
        </motion.button>
      </div>
    </div>
  );
}
