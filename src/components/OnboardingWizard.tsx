import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Flame, Sparkles, Clock } from 'lucide-react';
import { COURSES } from '../data/coursesData';
import { CourseId, NativeLang } from '../types/language';
import { LingoSproutLogo, StudyMascot } from './StudyMascot';
import { sounds } from '../utils/sounds';

interface OnboardingWizardProps {
  onComplete: (config: {
    nativeLang: NativeLang;
    targetCourseId: CourseId;
    dailyGoal: number;
  }) => void;
}

const DAILY_GOALS = [
  {
    id: 'casual',
    xp: 20,
    minutes: 5,
    title: 'Casual',
    titleBn: 'সহজ লক্ষ্য',
    desc: '5 min/day · 20 XP',
    descBn: 'দৈনিক ৫ মিনিট · ২০ XP',
  },
  {
    id: 'regular',
    xp: 50,
    minutes: 10,
    title: 'Regular',
    titleBn: 'নিয়মিত লক্ষ্য',
    desc: '10 min/day · 50 XP',
    descBn: 'দৈনিক ১০ মিনিট · ৫০ XP',
    recommended: true,
  },
  {
    id: 'serious',
    xp: 100,
    minutes: 15,
    title: 'Serious',
    titleBn: 'গভীর অনুশীলন',
    desc: '15 min/day · 100 XP',
    descBn: 'দৈনিক ১৫ মিনিট · ১০০ XP',
  },
];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [nativeLang, setNativeLang] = useState<NativeLang>('en');
  const [targetCourseId, setTargetCourseId] = useState<CourseId>('en-mastery');
  const [dailyGoal, setDailyGoal] = useState<number>(50);

  const isBn = nativeLang === 'bn';
  const progressPct = (step / 3) * 100;

  const handleNext = () => {
    sounds.pop();
    if (step === 1) {
      if (nativeLang === 'bn' && targetCourseId === 'en-mastery') {
        setTargetCourseId('en-spoken');
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      sounds.levelUp();
      onComplete({ nativeLang, targetCourseId, dailyGoal });
    }
  };

  const handleBack = () => {
    sounds.click();
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F7F9FA] px-4 py-5 min-h-screen">
      {/* Header + Progress Bar */}
      <div className="flex items-center gap-3 mb-5">
        {step > 1 ? (
          <button
            type="button"
            onClick={handleBack}
            className="w-11 h-11 rounded-2xl bg-white border-2 border-b-4 border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer shrink-0"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-11 h-11 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center shrink-0">
            <LingoSproutLogo size={28} />
          </div>
        )}

        <div className="flex-1 h-4 bg-slate-200 rounded-full overflow-hidden p-0.5">
          <motion.div
            className="h-full bg-[#58CC02] rounded-full relative overflow-hidden"
            initial={{ width: '0%' }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          >
            <div className="absolute inset-x-0 top-0.5 h-1 bg-white/30 rounded-full mx-1" />
          </motion.div>
        </div>

        <span className="text-xs font-extrabold text-slate-500 tabular-nums shrink-0">
          {step}/3
        </span>
      </div>

      {/* Mascot Dialogue Bubble */}
      <div className="flex items-center gap-3 mb-5">
        <StudyMascot
          mood={step === 3 ? 'cheering' : step === 2 ? 'thinking' : 'happy'}
          size={74}
          className="shrink-0"
        />
        <div className="flex-1 bg-white border-2 border-b-4 border-slate-200 rounded-2xl px-4 py-3">
          <p className={`text-sm font-extrabold text-slate-800 ${isBn ? 'font-bengali' : ''}`}>
            {step === 1 &&
              (isBn
                ? 'স্বাগতম! আপনি কোন ভাষায় শিখতে চান?'
                : 'Welcome to LingoSprout! Pick your instruction language.')}
            {step === 2 &&
              (isBn
                ? 'দারুণ! এবার কোন ভাষাটি আয়ত্ত করতে চান?'
                : 'Great choice! Which language track would you like to master?')}
            {step === 3 &&
              (isBn
                ? 'প্রতিদিন একটু অনুশীলনই আপনাকে লক্ষ্যে পৌঁছে দেবে!'
                : 'Set a daily study habit to unlock your CEFR learning path.')}
          </p>
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto pb-4">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <h1 className="text-xl font-black text-slate-900 mb-3">
                I speak... / আমি কথা বলি...
              </h1>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  sounds.click();
                  setNativeLang('en');
                }}
                className={`w-full p-4 rounded-2xl border-2 border-b-4 flex items-center justify-between text-left transition-all duration-100 active:border-b-0 active:translate-y-[3px] cursor-pointer ${
                  nativeLang === 'en'
                    ? 'bg-[#DDF4FF] border-[#1CB0F6] text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl" aria-hidden="true">
                    🌐
                  </span>
                  <div>
                    <div className="text-base font-black">English</div>
                    <div className="text-xs font-bold text-slate-500">
                      Learn through English
                    </div>
                  </div>
                </div>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                    nativeLang === 'en'
                      ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                      : 'border-slate-300 bg-slate-50'
                  }`}
                >
                  {nativeLang === 'en' && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  sounds.click();
                  setNativeLang('bn');
                }}
                className={`w-full p-4 rounded-2xl border-2 border-b-4 flex items-center justify-between text-left transition-all duration-100 active:border-b-0 active:translate-y-[3px] cursor-pointer ${
                  nativeLang === 'bn'
                    ? 'bg-[#DDF4FF] border-[#1CB0F6] text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl" aria-hidden="true">
                    🇧🇩
                  </span>
                  <div className="font-bengali">
                    <div className="text-base font-bold">বাংলা / Bengali</div>
                    <div className="text-xs font-semibold text-slate-500">
                      বাংলা মাধ্যমে ভাষা শিখুন
                    </div>
                  </div>
                </div>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                    nativeLang === 'bn'
                      ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                      : 'border-slate-300 bg-slate-50'
                  }`}
                >
                  {nativeLang === 'bn' && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
              </motion.button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
            >
              <h1 className={`text-xl font-black text-slate-900 mb-3 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'আমি শিখতে চাই...' : 'I want to learn...'}
              </h1>

              <div className="grid grid-cols-1 gap-2.5">
                {COURSES.map((course) => {
                  const selected = targetCourseId === course.id;
                  return (
                    <motion.button
                      key={course.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        sounds.click();
                        setTargetCourseId(course.id);
                      }}
                      className={`h-[84px] w-full px-4 rounded-2xl border-2 border-b-4 flex items-center justify-between text-left transition-all duration-100 active:border-b-0 active:translate-y-[3px] cursor-pointer ${
                        selected
                          ? 'bg-[#E9FCD9] border-[#58CC02] text-slate-900'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                          {course.flag}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-[15px] font-black truncate ${isBn ? 'font-bengali' : ''}`}>
                              {isBn ? course.titleBn : course.title}
                            </span>
                            <span className="text-xs font-bold text-slate-400 shrink-0">
                              {course.nativeScript}
                            </span>
                          </div>
                          <p className={`text-xs font-bold text-slate-500 truncate mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
                            {isBn ? course.subtitleBn : course.subtitle}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ml-2 ${
                          selected
                            ? 'bg-[#58CC02] border-[#46A302] text-white'
                            : 'border-slate-300 bg-slate-50'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <h1 className={`text-xl font-black text-slate-900 mb-3 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'দৈনিক অনুশীলনের লক্ষ্য ঠিক করুন' : 'Set your daily study goal'}
              </h1>

              {DAILY_GOALS.map((goal) => {
                const selected = dailyGoal === goal.xp;
                return (
                  <motion.button
                    key={goal.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      sounds.click();
                      setDailyGoal(goal.xp);
                    }}
                    className={`w-full p-4 rounded-2xl border-2 border-b-4 flex items-center justify-between text-left transition-all duration-100 active:border-b-0 active:translate-y-[3px] cursor-pointer ${
                      selected
                        ? 'bg-[#FFF5D6] border-[#FFC800] text-slate-900'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                          selected
                            ? 'bg-[#FFC800] text-slate-900'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {goal.id === 'serious' ? (
                          <Flame className="w-5 h-5" />
                        ) : goal.id === 'regular' ? (
                          <Sparkles className="w-5 h-5" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className={`text-base font-black ${isBn ? 'font-bengali' : ''}`}>
                          {isBn ? goal.titleBn : goal.title}
                        </div>
                        <div className={`text-xs font-bold text-slate-500 tabular-nums ${isBn ? 'font-bengali' : ''}`}>
                          {isBn ? goal.descBn : goal.desc}
                        </div>
                      </div>
                    </div>

                    <span className="text-xs font-extrabold text-slate-600 tabular-nums">
                      {goal.xp} XP
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Primary Action */}
      <div className="pt-3 border-t border-slate-200/80 bg-[#F7F9FA]">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full py-3.5 px-6 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white font-extrabold text-base tracking-wide active:border-b-0 active:translate-y-[3px] transition-all duration-100 select-none cursor-pointer"
        >
          {step === 3
            ? isBn
              ? 'শেখা শুরু করুন'
              : 'START LEARNING PATH'
            : isBn
            ? 'পরবর্তী ধাপ'
            : 'CONTINUE'}
        </motion.button>
      </div>
    </div>
  );
}
