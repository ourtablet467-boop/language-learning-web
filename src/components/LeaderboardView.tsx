import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  Navigation,
  Shield,
  TrendingUp,
} from 'lucide-react';
import {
  getCourseById,
  getLeagueTierForXP,
  LEAGUE_TIERS,
  REGIONAL_SEED_LEARNERS,
} from '../data/coursesData';
import { fetchPublicLeaderboard } from '../firebase';
import { LeaderboardEntry, LearnerProfile, LeagueTierId } from '../types/language';
import { sounds } from '../utils/sounds';
import { LeagueBadge } from './LeagueBadge';

interface LeaderboardViewProps {
  profile: LearnerProfile;
  isGuest: boolean;
  onGoogleSignIn: () => void;
}

function getSeasonCountdown(): string {
  const now = new Date();
  // Next Sunday midnight UTC/local weekly reset
  const day = now.getDay();
  const daysUntilReset = (7 - day) % 7 || 7;
  const reset = new Date(now);
  reset.setDate(now.getDate() + daysUntilReset);
  reset.setHours(0, 0, 0, 0);
  const diffMs = Math.max(0, reset.getTime() - now.getTime());
  const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const h = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diffMs / (1000 * 60)) % 60);
  return `${d}d ${h}h ${m}m`;
}

export function LeaderboardView({
  profile,
  isGuest,
  onGoogleSignIn,
}: LeaderboardViewProps) {
  const isBn = profile.nativeLang === 'bn';
  const currentTier = getLeagueTierForXP(profile.weeklyXP);
  const [selectedTierIdx, setSelectedTierIdx] = useState<number>(() =>
    Math.max(
      0,
      LEAGUE_TIERS.findIndex((t) => t.id === currentTier.id)
    )
  );
  const [remoteEntries, setRemoteEntries] = useState<LeaderboardEntry[]>([]);
  const [countdown, setCountdown] = useState<string>(() => getSeasonCountdown());

  const userRowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchPublicLeaderboard()
      .then((list) => setRemoteEntries(list))
      .catch(() => {});

    const timer = window.setInterval(() => {
      setCountdown(getSeasonCountdown());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const displayedTier = LEAGUE_TIERS[selectedTierIdx] || currentTier;
  const isViewingUserTier = displayedTier.id === currentTier.id;

  const rankedEntries = useMemo<LeaderboardEntry[]>(() => {
    const map = new Map<string, LeaderboardEntry>();

    // Regional & global active learners
    for (const seed of REGIONAL_SEED_LEARNERS) {
      map.set(seed.uid, {
        ...seed,
        leagueTier: getLeagueTierForXP(seed.weeklyXP).id,
      });
    }

    // Merge real Firestore publicProfiles
    for (const remote of remoteEntries) {
      map.set(remote.uid, remote);
    }

    // Upsert current user cleanly
    const selfUid = profile.uid || 'local-scholar';
    map.set(selfUid, {
      uid: selfUid,
      displayName: profile.displayName || 'You',
      photoURL: profile.photoURL,
      countryFlag: '🌟',
      targetCourseId: profile.targetCourseId,
      weeklyXP: profile.weeklyXP,
      totalXP: profile.totalXP,
      streak: profile.streak,
      leagueTier: currentTier.id as LeagueTierId,
      isCurrentUser: true,
    });

    const list = Array.from(map.values()).sort((a, b) => b.weeklyXP - a.weeklyXP);
    return list;
  }, [remoteEntries, profile, currentTier.id]);

  const userRank = rankedEntries.findIndex((e) => e.isCurrentUser) + 1;
  const promoteCutoff = displayedTier.promoteCount;
  const safeCutoff =
    displayedTier.demoteCount > 0
      ? Math.max(promoteCutoff + 1, rankedEntries.length - displayedTier.demoteCount)
      : rankedEntries.length;

  const scrollToUser = () => {
    sounds.click();
    userRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex-1 overflow-y-auto pb-28 px-4 pt-4">
      {/* Interactive 7-Tier League Carousel */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-extrabold text-slate-500">
            {isBn ? 'সাপ্তাহিক মেরিট লিগ' : 'Weekly Merit League'}
          </div>
          <div className="inline-flex items-center gap-1 text-xs font-black text-[#1CB0F6] tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{countdown}</span>
          </div>
        </div>

        {/* Carousel Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={selectedTierIdx === 0}
            onClick={() => {
              sounds.click();
              setSelectedTierIdx((i) => Math.max(0, i - 1));
            }}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
            aria-label="Previous league tier"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center text-center flex-1">
            <motion.div
              key={displayedTier.id}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <LeagueBadge
                tierId={displayedTier.id}
                size={76}
                locked={selectedTierIdx > LEAGUE_TIERS.findIndex((t) => t.id === currentTier.id)}
              />
            </motion.div>

            <h2 className="text-lg font-black text-slate-900 mt-1">
              {isBn ? `${displayedTier.nameBn} লিগ` : `${displayedTier.name} League`}
            </h2>
            <p className="text-xs font-bold text-slate-500 tabular-nums">
              {displayedTier.minXP}+ Weekly XP ·{' '}
              {isViewingUserTier
                ? isBn
                  ? `আপনার র‍্যাঙ্ক #${userRank}`
                  : `Your Rank #${userRank}`
                : isBn
                ? 'লিগ প্রিভিউ'
                : 'Tier Preview'}
            </p>
          </div>

          <button
            type="button"
            disabled={selectedTierIdx === LEAGUE_TIERS.length - 1}
            onClick={() => {
              sounds.click();
              setSelectedTierIdx((i) =>
                Math.min(LEAGUE_TIERS.length - 1, i + 1)
              );
            }}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
            aria-label="Next league tier"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Tier Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {LEAGUE_TIERS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sounds.click();
                setSelectedTierIdx(idx);
              }}
              aria-label={`Select ${t.name} tier`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === selectedTierIdx
                  ? 'w-6 bg-[#58CC02]'
                  : t.id === currentTier.id
                  ? 'w-2.5 bg-[#FFC800]'
                  : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Infinity Championship Notice */}
        {displayedTier.id === 'infinity' && (
          <div className="mt-3 p-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-[#FFC800] shrink-0" />
            <p className="text-xs font-extrabold leading-snug">
              Championship Tier — No Safe Zone! Top finishers earn Champion
              Honors.
            </p>
          </div>
        )}
      </div>

      {/* Quick Actions: Scroll to Rank & Guest Sync */}
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={scrollToUser}
          className="flex-1 py-2.5 px-3 rounded-xl bg-white border-2 border-b-4 border-slate-200 hover:border-slate-300 text-slate-700 font-extrabold text-xs flex items-center justify-center gap-1.5 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 text-[#58CC02]" />
          <span>{isBn ? `আমার র‍্যাঙ্ক (#${userRank})` : `Jump to Rank (#${userRank})`}</span>
        </button>

        {isGuest && (
          <button
            type="button"
            onClick={() => {
              sounds.pop();
              onGoogleSignIn();
            }}
            className="flex-1 py-2.5 px-3 rounded-xl border-b-4 bg-[#1CB0F6] hover:bg-[#1899D6] border-[#1899D6] text-white font-extrabold text-xs active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
          >
            {isBn ? 'Google দিয়ে যোগ দিন' : 'Join Global Rank'}
          </button>
        )}
      </div>

      {/* Ranked Leaderboard Table with Chorcha Promotion & Safe Zone Dividers */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl overflow-hidden">
        {rankedEntries.map((entry, idx) => {
          const rank = idx + 1;
          const course = getCourseById(entry.targetCourseId);
          const showPromotionDivider =
            promoteCutoff > 0 && idx === promoteCutoff;
          const showSafeZoneDivider =
            displayedTier.id !== 'infinity' &&
            displayedTier.demoteCount > 0 &&
            idx === safeCutoff;

          return (
            <div key={entry.uid}>
              {/* Promotion Zone Threshold */}
              {showPromotionDivider && (
                <div className="px-4 py-2 bg-emerald-50 border-y border-emerald-200 flex items-center justify-center gap-1.5 text-emerald-700 text-[11px] font-black tracking-wider">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>▲ PROMOTION ZONE</span>
                </div>
              )}

              {/* Safe Zone Threshold */}
              {showSafeZoneDivider && (
                <div className="px-4 py-2 bg-amber-50 border-y border-amber-200 flex items-center justify-center gap-1.5 text-amber-700 text-[11px] font-black tracking-wider">
                  <Shield className="w-3.5 h-3.5" />
                  <span>🛡️ SAFE ZONE</span>
                </div>
              )}

              <div
                ref={entry.isCurrentUser ? userRowRef : undefined}
                className={`px-3.5 py-3 flex items-center justify-between gap-3 border-b border-slate-100 last:border-b-0 transition-colors ${
                  entry.isCurrentUser
                    ? 'bg-[#E9FCD9] ring-2 ring-inset ring-[#58CC02]'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black tabular-nums shrink-0 ${
                      rank === 1
                        ? 'bg-[#FFC800] text-slate-900'
                        : rank === 2
                        ? 'bg-slate-200 text-slate-800'
                        : rank === 3
                        ? 'bg-amber-200 text-amber-900'
                        : 'text-slate-500'
                    }`}
                  >
                    {rank}
                  </div>

                  {entry.photoURL ? (
                    <img
                      src={entry.photoURL}
                      alt={entry.displayName}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full border border-slate-200 object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-black text-slate-700 shrink-0">
                      {entry.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-slate-900 truncate">
                        {entry.displayName}
                      </span>
                      <span className="text-xs shrink-0">{entry.countryFlag}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                      <span>
                        {course.flag} {course.nativeScript}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 text-orange-500 tabular-nums">
                        <Flame className="w-3 h-3 fill-orange-500" />
                        {entry.streak}d
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-black text-slate-900 tabular-nums">
                    {entry.weeklyXP} XP
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
