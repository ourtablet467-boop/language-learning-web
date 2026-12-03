import { useState } from 'react';
import { motion } from 'motion/react';
import { HeartCrack, PlayCircle, RotateCcw, Clock } from 'lucide-react';
import { formatCountdown } from '../utils/antiCheat';
import { sounds } from '../utils/sounds';
import { AdContainer } from './AdContainer';

interface OutOfHeartsModalProps {
  open: boolean;
  secondsToNextHeart: number;
  hasSavedMistakes: boolean;
  isBn: boolean;
  onRefillOneHeart: () => void;
  onPracticeMistakes: () => void;
  onQuitToPath: () => void;
}

export function OutOfHeartsModal({
  open,
  secondsToNextHeart,
  hasSavedMistakes,
  isBn,
  onRefillOneHeart,
  onPracticeMistakes,
  onQuitToPath,
}: OutOfHeartsModalProps) {
  const [watchingSponsor, setWatchingSponsor] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" />
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-md bg-white rounded-3xl border-2 border-b-4 border-slate-200 p-5 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center mb-4">
          <motion.div
            animate={{ rotate: [0, -8, 8, -4, 0] }}
            transition={{ duration: 0.6 }}
            className="w-16 h-16 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center mb-3"
          >
            <HeartCrack className="w-8 h-8 text-[#FF4B4B]" />
          </motion.div>

          <h2 className={`text-xl font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
            {isBn ? 'আপনার সব হার্ট শেষ হয়ে গেছে!' : 'You ran out of hearts!'}
          </h2>
          <p className={`text-xs font-bold text-slate-500 mt-1 ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? 'পাঠ চালিয়ে যেতে নিচের যেকোনো একটি উপায় বেছে নিন।'
              : 'Refill a heart to continue this lesson right where you paused.'}
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-extrabold text-slate-700 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#1CB0F6]" />
            <span>
              {isBn ? 'পরবর্তী ফ্রি হার্ট:' : 'Next free heart in'}{' '}
              {formatCountdown(secondsToNextHeart)}
            </span>
          </div>
        </div>

        {watchingSponsor ? (
          <AdContainer
            slotId="adsense-rewarded-heart"
            isBn={isBn}
            onRewardComplete={() => {
              sounds.levelUp();
              setWatchingSponsor(false);
              onRefillOneHeart();
            }}
          />
        ) : (
          <div className="space-y-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                sounds.pop();
                setWatchingSponsor(true);
              }}
              className="w-full py-3.5 px-4 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white font-extrabold text-sm flex items-center justify-center gap-2 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
            >
              <PlayCircle className="w-5 h-5" />
              <span className={isBn ? 'font-bengali' : ''}>
                {isBn
                  ? 'ছোট বিজ্ঞাপন দেখে +১ হার্ট নিন'
                  : 'Watch Short Sponsor Ad for +1 Heart'}
              </span>
            </motion.button>

            {hasSavedMistakes && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  sounds.click();
                  onPracticeMistakes();
                }}
                className="w-full py-3 px-4 rounded-2xl border-2 border-b-4 bg-[#1CB0F6] hover:bg-[#1899D6] border-[#1899D6] text-white font-extrabold text-sm flex items-center justify-center gap-2 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className={isBn ? 'font-bengali' : ''}>
                  {isBn
                    ? 'ভুল অনুশীলন করে +১ হার্ট অর্জন করুন'
                    : 'Practice Mistakes to Earn +1 Heart'}
                </span>
              </motion.button>
            )}

            <button
              type="button"
              onClick={() => {
                sounds.click();
                onQuitToPath();
              }}
              className="w-full py-3 px-4 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-extrabold text-sm cursor-pointer"
            >
              {isBn ? 'পাথ পেজে ফিরে যান' : 'Quit to Path'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
