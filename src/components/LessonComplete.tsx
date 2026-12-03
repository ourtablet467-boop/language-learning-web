import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Share2,
  Target,
  Zap,
  ShieldAlert,
} from 'lucide-react';
import { LessonResultSummary } from '../types/language';
import { StudyMascot } from './StudyMascot';
import { AdContainer } from './AdContainer';
import { sounds } from '../utils/sounds';

interface LessonCompleteProps {
  summary: LessonResultSummary;
  isBn: boolean;
  isGuest: boolean;
  onGoogleSignIn: () => void;
  onContinue: () => void;
}

export function LessonComplete({
  summary,
  isBn,
  isGuest,
  onGoogleSignIn,
  onContinue,
}: LessonCompleteProps) {
  const [showInterstitial, setShowInterstitial] = useState(true);
  const [shareCopied, setShareCopied] = useState(false);

  const minutes = Math.floor(summary.durationSeconds / 60);
  const seconds = summary.durationSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleShare = async () => {
    sounds.pop();
    const text = `I just completed "${summary.lessonTitle}" on LingoSprout with ${summary.accuracy}% accuracy and earned +${summary.xpAwarded} Study XP!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'LingoSprout Progress', text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    }
  };

  if (showInterstitial) {
    return (
      <div className="flex-1 flex flex-col justify-center px-4 py-6 bg-[#F7F9FA] min-h-screen">
        <div className="text-center mb-3">
          <h2 className={`text-lg font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
            {isBn ? 'পাঠ সম্পন্ন হয়েছে!' : 'Lesson Complete!'}
          </h2>
          <p className={`text-xs font-bold text-slate-500 ${isBn ? 'font-bengali' : ''}`}>
            {isBn ? 'আপনার স্কোর ও XP প্রস্তুত হচ্ছে...' : 'Preparing your Study XP breakdown...'}
          </p>
        </div>
        <AdContainer
          slotId="adsense-lesson-interstitial"
          isBn={isBn}
          onInterstitialContinue={() => {
            sounds.levelUp();
            setShowInterstitial(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between px-4 py-6 bg-[#F7F9FA] min-h-screen">
      <div className="flex flex-col items-center text-center pt-2">
        <StudyMascot mood="cheering" size={112} />

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-2xl font-black text-[#46A302] mt-3 ${isBn ? 'font-bengali' : ''}`}
        >
          {summary.isMistakePractice
            ? isBn
              ? 'ভুল সংশোধন সম্পন্ন!'
              : 'Mistakes Mastered!'
            : isBn
            ? 'দারুণ! পাঠ সম্পন্ন হয়েছে!'
            : 'Lesson Complete!'}
        </motion.h1>

        <p className={`text-sm font-bold text-slate-500 mt-1 ${isBn ? 'font-bengali' : ''}`}>
          {summary.lessonTitle}
        </p>

        {/* Anti-bot / daily cap polite study guidance */}
        {summary.isSpeedFlagged && (
          <div className="mt-4 w-full bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-left flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className={`text-xs font-bold text-amber-900 leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'মনোযোগ দিয়ে পড়ার ও শোনার জন্য প্রতিটি পাঠে অন্তত ৪৫ সেকেন্ড সময় নিন (সর্বোচ্চ গতিতে ০ XP)।'
                : 'Take your time reading and listening carefully (minimum 45s) to earn Study XP.'}
            </p>
          </div>
        )}

        {summary.isCapReached && (
          <div className="mt-4 w-full bg-sky-50 border-2 border-sky-200 rounded-2xl p-3 text-left flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#1CB0F6] shrink-0 mt-0.5" />
            <p className={`text-xs font-bold text-sky-900 leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'আজকের ১৫টি XP পাঠের সীমা পূর্ণ হয়েছে! আপনি বিনামূল্যে আরও অনুশীলন চালিয়ে যেতে পারেন।'
                : 'Daily 15-lesson XP cap reached! You can keep practicing freely with 0 XP until midnight.'}
            </p>
          </div>
        )}

        {/* 3 Stat Cards */}
        <div className="grid grid-cols-3 gap-2.5 w-full mt-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="bg-[#FFC800] border-2 border-b-4 border-[#E5A400] rounded-2xl p-3 text-slate-900"
          >
            <div className="text-[11px] font-black flex items-center justify-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-slate-900" />
              Study XP
            </div>
            <div className="text-xl font-black mt-1 tabular-nums">
              +{summary.xpAwarded}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="bg-[#58CC02] border-2 border-b-4 border-[#46A302] rounded-2xl p-3 text-white"
          >
            <div className="text-[11px] font-black flex items-center justify-center gap-1">
              <Target className="w-3.5 h-3.5" />
              Accuracy
            </div>
            <div className="text-xl font-black mt-1 tabular-nums">
              {summary.accuracy}%
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            className="bg-[#1CB0F6] border-2 border-b-4 border-[#1899D6] rounded-2xl p-3 text-white"
          >
            <div className="text-[11px] font-black flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Time
            </div>
            <div className="text-xl font-black mt-1 tabular-nums">
              {formattedTime}
            </div>
          </motion.div>
        </div>

        {/* Google Sign-in Save Progress Prompt for Guests */}
        {isGuest && (
          <div className="mt-5 w-full bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-4 text-left">
            <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'আপনার অগ্রগতি সংরক্ষণ করুন'
                : 'Save Progress with Google'}
            </div>
            <p className={`text-xs font-semibold text-slate-500 mt-0.5 mb-3 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'আপনার অর্জিত XP, স্ট্রিক ও লিগ র‍্যাঙ্কিং ক্লাউডে সিঙ্ক করতে সাইন-ইন করুন।'
                : 'Sync your Study XP, streak, hearts, and Weekly League rank across devices.'}
            </p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                sounds.pop();
                onGoogleSignIn();
              }}
              className="w-full py-2.5 px-4 rounded-xl border-2 border-b-4 border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-extrabold text-xs active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
            >
              {isBn ? 'Google দিয়ে সংরক্ষণ করুন' : 'Continue with Google'}
            </motion.button>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2.5 pt-4">
        <button
          type="button"
          onClick={handleShare}
          className="w-full py-3 px-5 rounded-2xl border-2 border-b-4 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-sm flex items-center justify-center gap-2 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
        >
          <Share2 className="w-4 h-4 text-[#1CB0F6]" />
          <span>
            {shareCopied
              ? isBn
                ? 'অগ্রগতি কপি হয়েছে!'
                : 'Progress Copied!'
              : isBn
              ? 'অগ্রগতি শেয়ার করুন'
              : 'Share Progress'}
          </span>
        </button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sounds.pop();
            onContinue();
          }}
          className="w-full py-3.5 px-6 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white font-extrabold text-base active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
        >
          {isBn ? 'চালিয়ে যান' : 'CONTINUE'}
        </motion.button>
      </div>
    </div>
  );
}
