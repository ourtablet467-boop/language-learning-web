import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpenCheck, ShieldCheck } from 'lucide-react';

export type AdSlotId =
  | 'adsense-lesson-bottom'
  | 'adsense-lesson-interstitial'
  | 'adsense-rewarded-heart'
  | 'adsense-profile-footer';

interface AdContainerProps {
  slotId: AdSlotId;
  onInterstitialContinue?: () => void;
  onRewardComplete?: () => void;
  isBn?: boolean;
  className?: string;
}

export function AdContainer({
  slotId,
  onInterstitialContinue,
  onRewardComplete,
  isBn = false,
  className = '',
}: AdContainerProps) {
  const [countdown, setCountdown] = useState<number>(
    slotId === 'adsense-rewarded-heart'
      ? 5
      : slotId === 'adsense-lesson-interstitial'
      ? 3
      : 0
  );

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  if (slotId === 'adsense-lesson-interstitial') {
    return (
      <div className={`my-5 w-full ${className}`}>
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 shadow-sm">
          <div className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase mb-2 text-center">
            Advertisement
          </div>
          <div className="min-h-[180px] rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center p-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E9FCD9] text-[#46A302] flex items-center justify-center mb-3">
              <BookOpenCheck className="w-6 h-6" />
            </div>
            <div className="text-sm font-black text-slate-800">
              LingoSprout Educational Partner Slot
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-1 max-w-xs">
              AdSense-safe transition container (`{slotId}`) with reserved height to
              prevent layout shift.
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={countdown === 0 ? { scale: 0.97 } : undefined}
            disabled={countdown > 0}
            onClick={onInterstitialContinue}
            className={`mt-4 w-full py-3.5 px-5 rounded-2xl border-b-4 font-extrabold text-sm transition-all cursor-pointer ${
              countdown > 0
                ? 'bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed'
                : 'bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white active:border-b-0 active:translate-y-[3px]'
            }`}
          >
            {countdown > 0
              ? isBn
                ? `ফলাফল দেখতে অপেক্ষা করুন (${countdown}s)`
                : `Continue to Results (${countdown}s)`
              : isBn
              ? 'ফলাফল দেখুন'
              : 'Continue to Results'}
          </motion.button>
        </div>
      </div>
    );
  }

  if (slotId === 'adsense-rewarded-heart') {
    return (
      <div className={`my-4 w-full ${className}`}>
        <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 text-center">
          <div className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase mb-2">
            Advertisement · Sponsor Break
          </div>
          <div className="min-h-[140px] rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center p-4">
            <ShieldCheck className="w-8 h-8 text-[#1CB0F6] mb-2" />
            <div className="text-sm font-black text-slate-800">
              Sponsored Heart Refill
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              {countdown > 0
                ? isBn
                  ? `+১ হার্ট আনলক হচ্ছে (${countdown} সেকেন্ড)...`
                  : `Unlocking +1 Heart in ${countdown}s...`
                : isBn
                ? 'আপনার +১ হার্ট প্রস্তুত!'
                : 'Your +1 Heart is ready to claim!'}
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={countdown === 0 ? { scale: 0.97 } : undefined}
            disabled={countdown > 0}
            onClick={onRewardComplete}
            className={`mt-3 w-full py-3 px-5 rounded-2xl border-b-4 font-extrabold text-sm transition-all cursor-pointer ${
              countdown > 0
                ? 'bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed'
                : 'bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white active:border-b-0 active:translate-y-[3px]'
            }`}
          >
            {countdown > 0
              ? isBn
                ? `অপেক্ষা করুন (${countdown}s)`
                : `Sponsor Timer (${countdown}s)`
              : isBn
              ? '+১ হার্ট সংগ্রহ করুন'
              : 'Claim +1 Heart & Resume'}
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      className={`my-5 w-full ${className}`}
    >
      <div className="rounded-2xl border border-slate-200 bg-white/90 px-3 py-2 text-center">
        <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
          Advertisement
        </div>
        <div className="min-h-[60px] rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center px-3">
          <span className="text-xs font-bold text-slate-400">
            AdSense Safe Banner · {slotId}
          </span>
        </div>
      </div>
    </aside>
  );
}
