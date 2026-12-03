import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  Flame,
  Heart,
  Volume2,
  VolumeX,
  Zap,
  Check,
} from 'lucide-react';
import { getCourseById } from '../data/coursesData';
import { LearnerProfile } from '../types/language';
import { formatCountdown, MAX_HEARTS } from '../utils/antiCheat';
import { sounds } from '../utils/sounds';

interface TopBarProps {
  profile: LearnerProfile;
  secondsToNextHeart: number;
  heartShakeKey: number;
  onOpenCourseSwitcher: () => void;
  onToggleMute: () => void;
}

const WEEK_DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const WEEK_DAYS_BN = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'];

export function TopBar({
  profile,
  secondsToNextHeart,
  heartShakeKey,
  onOpenCourseSwitcher,
  onToggleMute,
}: TopBarProps) {
  const [openPopover, setOpenPopover] = useState<'streak' | 'hearts' | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const course = getCourseById(profile.targetCourseId);
  const isBn = profile.nativeLang === 'bn';
  const dailyPct = Math.min(100, Math.round((profile.dailyXP / profile.dailyGoal) * 100));

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header
      ref={barRef}
      className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200 px-3 py-2.5 flex items-center justify-between gap-1.5"
    >
      {/* Course Switcher Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => {
          sounds.click();
          setOpenPopover(null);
          onOpenCourseSwitcher();
        }}
        className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border-2 border-b-4 border-slate-200 flex items-center gap-1.5 text-slate-800 font-extrabold text-xs active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer shrink-0"
        aria-label="Switch language course"
      >
        <span className="text-lg leading-none">{course.flag}</span>
        <span className="max-w-[68px] truncate whitespace-nowrap">
          {course.nativeScript}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
      </motion.button>

      {/* Metrics Cluster */}
      <div className="flex items-center gap-1.5">
        {/* Streak Trigger */}
        <button
          type="button"
          onClick={() => {
            sounds.click();
            setOpenPopover(openPopover === 'streak' ? null : 'streak');
          }}
          className="min-h-[40px] px-2 py-1 rounded-xl hover:bg-orange-50 flex items-center gap-1 text-orange-500 font-black text-xs tabular-nums cursor-pointer transition-colors"
          aria-label="Daily streak details"
        >
          <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
          <span>{profile.streak}</span>
        </button>

        {/* Study XP + Daily Goal Ring */}
        <div
          className="min-h-[40px] px-2 py-1 rounded-xl bg-amber-50/70 flex items-center gap-1.5 text-amber-600 font-black text-xs tabular-nums"
          title={`${profile.dailyXP} / ${profile.dailyGoal} Daily XP`}
        >
          <div className="relative w-5 h-5 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 -rotate-90" viewBox="0 0 24 24">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="3"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="#E5A400"
                strokeWidth="3"
                strokeDasharray={56.5}
                strokeDashoffset={56.5 - (56.5 * dailyPct) / 100}
                strokeLinecap="round"
              />
            </svg>
            <Zap className="w-2.5 h-2.5 text-amber-600 fill-amber-500 absolute" />
          </div>
          <span className="whitespace-nowrap">
            {profile.dailyXP}/{profile.dailyGoal}
          </span>
        </div>

        {/* 5-Heart Pill */}
        <motion.button
          key={heartShakeKey}
          type="button"
          animate={
            heartShakeKey > 0
              ? { x: [0, -5, 5, -4, 4, 0] }
              : undefined
          }
          transition={{ duration: 0.35 }}
          onClick={() => {
            sounds.click();
            setOpenPopover(openPopover === 'hearts' ? null : 'hearts');
          }}
          className="min-h-[40px] px-2 py-1 rounded-xl hover:bg-red-50 flex items-center gap-1 text-[#FF4B4B] font-black text-xs tabular-nums cursor-pointer transition-colors"
          aria-label="Heart energy details"
        >
          <Heart className="w-4 h-4 fill-[#FF4B4B] text-[#FF4B4B]" />
          <span>
            {profile.hearts}/{MAX_HEARTS}
          </span>
        </motion.button>

        {/* Sound Mute/Unmute Toggle */}
        <button
          type="button"
          onClick={() => {
            onToggleMute();
          }}
          className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer transition-colors shrink-0"
          aria-label={profile.muted ? 'Unmute sound effects' : 'Mute sound effects'}
        >
          {profile.muted ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#1CB0F6]" />
          )}
        </button>
      </div>

      {/* Streak & Heart Popovers */}
      <AnimatePresence>
        {openPopover === 'streak' && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute left-3 right-3 top-14 bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-4 shadow-xl z-40"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                  {isBn
                    ? `${profile.streak} দিনের ধারাবাহিক অনুশীলন`
                    : `${profile.streak}-Day Study Streak`}
                </h3>
                <p className={`text-xs font-semibold text-slate-500 ${isBn ? 'font-bengali' : ''}`}>
                  {isBn
                    ? 'সাপ্তাহিক ক্যালেন্ডার (শনি–শুক্র)'
                    : 'Weekly study calendar (Sat–Fri)'}
                </p>
              </div>
              <Flame className="w-6 h-6 text-orange-500 fill-orange-500" />
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {(isBn ? WEEK_DAYS_BN : WEEK_DAYS).map((day, idx) => {
                const active = profile.weeklyHistory[idx] ?? false;
                return (
                  <div key={day} className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-bold text-slate-500">
                      {day}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                        active
                          ? 'bg-orange-500 border-orange-600 text-white'
                          : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}
                    >
                      {active ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : (
                        <span className="text-[10px] font-bold">·</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {openPopover === 'hearts' && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute left-3 right-3 top-14 bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-4 shadow-xl z-40"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? '৫-হার্ট এনার্জি নিয়ম' : '5-Heart Study Shield'}
              </h3>
              <span className="text-xs font-black text-[#FF4B4B] tabular-nums">
                {profile.hearts}/{MAX_HEARTS}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mb-2.5">
              {Array.from({ length: MAX_HEARTS }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-6 h-6 ${
                    i < profile.hearts
                      ? 'fill-[#FF4B4B] text-[#FF4B4B]'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                />
              ))}
            </div>
            <p className={`text-xs font-semibold text-slate-600 leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
              {profile.hearts < MAX_HEARTS ? (
                <>
                  {isBn
                    ? 'প্রতি ৩০ মিনিটে স্বয়ংক্রিয়ভাবে +১ হার্ট যোগ হয়। পরবর্তী হার্ট:'
                    : '+1 Heart refills automatically every 30 minutes. Next free heart in:'}{' '}
                  <span className="font-black text-[#1CB0F6] tabular-nums">
                    {formatCountdown(secondsToNextHeart)}
                  </span>
                </>
              ) : isBn ? (
                'আপনার ৫টি হার্টই পূর্ণ আছে! প্রতি ৩০ মিনিটে স্বয়ংক্রিয়ভাবে +১ হার্ট রিস্টোর হয়।'
              ) : (
                'All 5 hearts are full! Whenever you lose a heart, +1 refills automatically every 30 minutes.'
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
