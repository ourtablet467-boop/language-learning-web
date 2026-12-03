import { motion } from 'motion/react';
import {
  Award,
  Flame,
  LogIn,
  LogOut,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getCourseById, getLeagueTierForXP } from '../data/coursesData';
import { LearnerProfile } from '../types/language';
import { sounds } from '../utils/sounds';
import { AdContainer } from './AdContainer';
import { LeagueBadge } from './LeagueBadge';
import { StudyMascot } from './StudyMascot';

interface ProfileViewProps {
  profile: LearnerProfile;
  isGuest: boolean;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onToggleMute: () => void;
  onChangeDailyGoal: (xp: number) => void;
  onStartMistakePractice: () => void;
}

export function ProfileView({
  profile,
  isGuest,
  onGoogleSignIn,
  onSignOut,
  onToggleMute,
  onChangeDailyGoal,
  onStartMistakePractice,
}: ProfileViewProps) {
  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);
  const league = getLeagueTierForXP(profile.weeklyXP);
  const dailyPct = Math.min(
    100,
    Math.round((profile.dailyXP / Math.max(1, profile.dailyGoal)) * 100)
  );
  const completedInCourse = profile.completedLessons.filter((id) =>
    id.startsWith(`${profile.targetCourseId}:`)
  ).length;
  const cefrStage = completedInCourse >= 5 ? 'CEFR A1+' : 'CEFR A1';

  return (
    <div className="flex-1 overflow-y-auto pb-28 px-4 pt-4">
      {/* Learner Identity Card */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5 mb-4">
        <div className="flex items-center gap-4">
          {profile.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl border-2 border-slate-200 object-cover shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#E9FCD9] border-2 border-[#58CC02] flex items-center justify-center shrink-0">
              <StudyMascot mood="happy" size={54} />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-black text-slate-900 truncate">
              {profile.displayName}
            </h1>
            <p className="text-xs font-bold text-slate-500 mt-0.5">
              {course.flag} {isBn ? course.titleBn : course.title} · {cefrStage}
            </p>
            <p className="text-xs font-extrabold text-[#46A302] mt-1 tabular-nums">
              {completedInCourse} / 10 Lessons Completed
            </p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100">
          {isGuest ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                sounds.pop();
                onGoogleSignIn();
              }}
              className="w-full py-3 px-4 rounded-2xl border-b-4 bg-[#1CB0F6] hover:bg-[#1899D6] border-[#1899D6] text-white font-extrabold text-sm flex items-center justify-center gap-2 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span className={isBn ? 'font-bengali' : ''}>
                {isBn
                  ? 'Google দিয়ে অগ্রগতি সংরক্ষণ করুন'
                  : 'Save Progress with Google'}
              </span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.click();
                onSignOut();
              }}
              className="w-full py-2.5 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{isBn ? 'সাইন আউট করুন' : 'Sign Out'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-3 text-center">
          <Zap className="w-5 h-5 text-amber-500 fill-amber-500 mx-auto mb-1" />
          <div className="text-lg font-black text-slate-900 tabular-nums">
            {profile.totalXP}
          </div>
          <div className="text-[11px] font-bold text-slate-500">Total XP</div>
        </div>

        <div className="bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-3 text-center">
          <Flame className="w-5 h-5 text-orange-500 fill-orange-500 mx-auto mb-1" />
          <div className="text-lg font-black text-slate-900 tabular-nums">
            {profile.streak}
          </div>
          <div className="text-[11px] font-bold text-slate-500">Day Streak</div>
        </div>

        <div className="bg-white border-2 border-b-4 border-slate-200 rounded-2xl p-3 text-center">
          <div className="flex justify-center mb-0.5">
            <LeagueBadge tierId={league.id} size={24} />
          </div>
          <div className="text-sm font-black text-slate-900 mt-1">
            {league.name}
          </div>
          <div className="text-[11px] font-bold text-slate-500">League</div>
        </div>
      </div>

      {/* Daily Goal Progress */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
            {isBn ? 'দৈনিক XP লক্ষ্য' : 'Daily Study Goal'}
          </span>
          <span className="text-xs font-black text-[#46A302] tabular-nums">
            {profile.dailyXP} / {profile.dailyGoal} XP
          </span>
        </div>
        <div className="h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 mb-3">
          <div
            className="h-full bg-[#58CC02] rounded-full transition-all"
            style={{ width: `${dailyPct}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[20, 50, 100].map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => {
                sounds.click();
                onChangeDailyGoal(goal);
              }}
              className={`py-2 rounded-xl border-2 text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                profile.dailyGoal === goal
                  ? 'bg-[#FFF5D6] border-[#FFC800] text-slate-900'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {goal} XP
            </button>
          ))}
        </div>
      </div>

      {/* Saved Mistakes Practice & Sound Settings */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {profile.muted ? (
              <VolumeX className="w-5 h-5 text-slate-400" />
            ) : (
              <Volume2 className="w-5 h-5 text-[#1CB0F6]" />
            )}
            <div>
              <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'সাউন্ড ইফেক্টস' : 'Sound Effects'}
              </div>
              <div className="text-xs font-semibold text-slate-500">
                {profile.muted ? 'Muted' : 'Synthesized tactile audio enabled'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className={`px-3.5 py-2 rounded-xl border-2 border-b-4 text-xs font-extrabold cursor-pointer active:border-b-0 active:translate-y-[2px] transition-all ${
              profile.muted
                ? 'bg-slate-100 border-slate-300 text-slate-600'
                : 'bg-[#58CC02] border-[#46A302] text-white'
            }`}
          >
            {profile.muted ? 'OFF' : 'ON'}
          </button>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#FFC800]" />
            <div>
              <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'সংরক্ষিত ভুল অনুশীলন' : 'Saved Mistake Deck'}
              </div>
              <div className="text-xs font-semibold text-slate-500 tabular-nums">
                {profile.savedMistakes.length} items queued for review
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={profile.savedMistakes.length === 0}
            onClick={() => {
              sounds.pop();
              onStartMistakePractice();
            }}
            className="px-3.5 py-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isBn ? 'রিভিউ' : 'Practice'}</span>
          </button>
        </div>
      </div>

      {/* AdSense Profile Footer */}
      <AdContainer slotId="adsense-profile-footer" />
    </div>
  );
}
