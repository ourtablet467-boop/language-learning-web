import { motion } from 'motion/react';
import {
  Check,
  Clock,
  Heart,
  PlayCircle,
  Trophy,
  Zap,
} from 'lucide-react';
import { getLeagueTierForXP } from '../data/coursesData';
import { LearnerProfile } from '../types/language';
import { formatCountdown, MAX_HEARTS } from '../utils/antiCheat';
import { sounds } from '../utils/sounds';
import { AdContainer } from './AdContainer';
import { LeagueBadge } from './LeagueBadge';
import { AnimatedStreakFlame } from './StudyMascot';

interface RightStatsSidebarProps {
  profile: LearnerProfile;
  secondsToNextHeart: number;
  onOpenHeartRefill: () => void;
  onOpenLeagues: () => void;
}

const WEEK_DAYS = ['S', 'S', 'M', 'T', 'W', 'T', 'F'];
const WEEK_DAYS_BN = ['শ', 'র', 'সো', 'ম', 'বু', 'বৃ', 'শু'];

export function RightStatsSidebar({
  profile,
  secondsToNextHeart,
  onOpenHeartRefill,
  onOpenLeagues,
}: RightStatsSidebarProps) {
  const isBn = profile.nativeLang === 'bn';
  const league = getLeagueTierForXP(profile.weeklyXP);
  const dailyPct = Math.min(
    100,
    Math.round((profile.dailyXP / Math.max(1, profile.dailyGoal)) * 100)
  );

  return (
    <aside
      aria-label="Live study stats"
      className="hidden lg:flex flex-col w-[288px] xl:w-[320px] shrink-0 sticky top-0 h-screen overflow-y-auto py-5 pr-4 xl:pr-5 pl-2 gap-4"
    >
      {/* Streak Flame Card */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-extrabold text-orange-500">
              {isBn ? 'ধারাবাহিক অনুশীলন' : 'Daily Study Streak'}
            </div>
            <div className="text-2xl font-black text-slate-900 tabular-nums mt-0.5">
              {profile.streak} {isBn ? 'দিন' : profile.streak === 1 ? 'Day' : 'Days'}
            </div>
          </div>
          <AnimatedStreakFlame active={profile.streak > 0} size={46} />
        </div>

        <div className="grid grid-cols-7 gap-1">
          {(isBn ? WEEK_DAYS_BN : WEEK_DAYS).map((day, idx) => {
            const active = profile.weeklyHistory[idx] ?? false;
            return (
              <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-slate-400">
                  {day}
                </span>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                    active
                      ? 'bg-orange-500 border-orange-600 text-white'
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                  }`}
                >
                  {active ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    <span className="text-[10px] font-bold">·</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5-Heart Energy & Rewarded Refill Card */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4">
        <div className="flex items-center justify-between mb-2.5">
          <span className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
            {isBn ? 'হার্ট এনার্জি' : 'Heart Shield'}
          </span>
          <span className="text-xs font-black text-[#FF4B4B] tabular-nums">
            {profile.hearts}/{MAX_HEARTS}
          </span>
        </div>

        <div className="flex items-center justify-between gap-1.5 mb-3">
          {Array.from({ length: MAX_HEARTS }).map((_, idx) => {
            const filled = idx < profile.hearts;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.08, 1] } : undefined}
                transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2 }}
                className={`flex-1 h-9 rounded-xl flex items-center justify-center border ${
                  filled
                    ? 'bg-red-50 border-red-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${
                    filled
                      ? 'fill-[#FF4B4B] text-[#FF4B4B]'
                      : 'fill-slate-200 text-slate-300'
                  }`}
                />
              </motion.div>
            );
          })}
        </div>

        {profile.hearts < MAX_HEARTS ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#1CB0F6]" />
              <span>
                {isBn ? 'পরবর্তী ফ্রি হার্ট:' : 'Next free heart in'}{' '}
                <strong className="text-[#1CB0F6]">
                  {formatCountdown(secondsToNextHeart)}
                </strong>
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                sounds.pop();
                onOpenHeartRefill();
              }}
              className="w-full py-2.5 px-3 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
            >
              <PlayCircle className="w-4 h-4" />
              <span className={isBn ? 'font-bengali' : ''}>
                {isBn ? 'স্পনসর অ্যাডে +১ হার্ট নিন' : 'Refill +1 Heart (Sponsor)'}
              </span>
            </motion.button>
          </div>
        ) : (
          <p className={`text-xs font-semibold text-slate-500 ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? 'সব হার্ট পূর্ণ আছে! প্রতিটি পাঠে মনোযোগ দিন।'
              : 'Full energy shield ready for lessons & CEFR checkpoints.'}
          </p>
        )}
      </div>

      {/* Daily XP & Weekly League Snapshot */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-600">
            <Zap className="w-4 h-4 fill-amber-500" />
            <span>{isBn ? 'দৈনিক Study XP' : 'Daily Study XP'}</span>
          </div>
          <span className="text-xs font-black text-slate-900 tabular-nums">
            {profile.dailyXP} / {profile.dailyGoal}
          </span>
        </div>

        <div className="h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
          <motion.div
            className="h-full bg-[#FFC800] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${dailyPct}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 24 }}
          />
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <LeagueBadge tierId={league.id} size={32} />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 truncate">
                {isBn ? `${league.nameBn} লিগ` : `${league.name} League`}
              </div>
              <div className="text-[11px] font-bold text-slate-500 tabular-nums">
                {profile.weeklyXP} Weekly XP
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.click();
              onOpenLeagues();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-700 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>{isBn ? 'লিগ' : 'Rank'}</span>
          </button>
        </div>
      </div>

      {/* AdSense-Safe Educational Sponsor Container */}
      <AdContainer
        slotId="adsense-profile-footer"
        isBn={isBn}
        className="my-0"
      />
    </aside>
  );
}
