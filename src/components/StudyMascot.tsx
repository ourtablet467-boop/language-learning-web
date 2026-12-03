import { motion } from 'motion/react';

export type MascotMood = 'happy' | 'cheering' | 'thinking';

interface StudyMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export function LingoSproutLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#58CC02" />
      <rect x="2" y="31" width="36" height="7" rx="3.5" fill="#46A302" />
      <path
        d="M20 27C20 27 12 22.5 12 15.5C12 11.5 15.5 9 20 9C24.5 9 28 11.5 28 15.5C28 22.5 20 27 20 27Z"
        fill="#FFFFFF"
      />
      <path
        d="M20 11.5C17.5 13.5 16.5 16.5 20 22.5C23.5 16.5 22.5 13.5 20 11.5Z"
        fill="#58CC02"
      />
      <circle cx="20" cy="14" r="2.2" fill="#FFC800" />
    </svg>
  );
}

export const FluencyraLogo = LingoSproutLogo;
export const VocaSproutLogo = LingoSproutLogo;

/**
 * Animated Streak Flame SVG for Desktop Stats & Celebration Banners.
 */
export function AnimatedStreakFlame({
  active = true,
  size = 44,
}: {
  active?: boolean;
  size?: number;
}) {
  return (
    <motion.div
      className="inline-flex items-center justify-center select-none"
      animate={
        active
          ? { scale: [1, 1.07, 0.98, 1], y: [0, -2, 0] }
          : undefined
      }
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M25.5 5C25.5 5 35 12.8 35 23.5C35 31.5 29.8 39 22 39C14.8 39 10 33.2 10 26.2C10 20.4 13.4 15.5 17 13C16.8 16.4 18.6 18.6 20.5 19.2C20.2 13.5 22.4 8.5 25.5 5Z"
          fill={active ? '#FF9600' : '#CBD5E1'}
          stroke={active ? '#E57C00' : '#94A3B8'}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 18C26.5 21.5 28 25 27.5 29.5C27.1 33 24.8 35.5 21.8 35.5C18.8 35.5 16.5 33 16.5 29.5C16.5 26 18.5 22.8 21.2 21.5C21.2 23.2 22 24.4 23 24.8C22.8 22.5 23 20.2 23.5 18Z"
          fill={active ? '#FFC800' : '#E2E8F0'}
        />
      </svg>
    </motion.div>
  );
}

/**
 * Animated Celebration Sparkles SVG Burst for Lesson / Story Completion.
 */
export function CelebrationBurst({ size = 120 }: { size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: [0.85, 1.06, 1], opacity: 1 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      aria-hidden="true"
    >
      <motion.circle
        cx="20"
        cy="28"
        r="5"
        fill="#FFC800"
        animate={{ y: [0, -6, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.circle
        cx="100"
        cy="30"
        r="4.5"
        fill="#1CB0F6"
        animate={{ y: [0, -5, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 1.7, repeat: Infinity, delay: 0.3 }}
      />
      <motion.path
        d="M16 74L21 68L26 74L21 80Z"
        fill="#58CC02"
        animate={{ rotate: [0, 45, 0] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      />
      <motion.path
        d="M96 76L101 70L106 76L101 82Z"
        fill="#FF4B4B"
        animate={{ rotate: [0, -45, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: 0.2 }}
      />
    </motion.svg>
  );
}

/**
 * Filo — LingoSprout's custom geometric owl-fox companion with 3 expressive moods.
 */
export function StudyMascot({
  mood = 'happy',
  size = 88,
  className = '',
}: StudyMascotProps) {
  const isCheering = mood === 'cheering';
  const isThinking = mood === 'thinking';

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none ${className}`}
      animate={
        isCheering
          ? { y: [0, -7, 0], rotate: [0, -3, 3, 0] }
          : isThinking
          ? { rotate: [0, -2, 0] }
          : { y: [0, -3, 0] }
      }
      transition={{
        duration: isCheering ? 1.1 : 2.6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`Filo the LingoSprout companion looking ${mood}`}
      >
        {/* Ground Shadow */}
        <ellipse cx="60" cy="110" rx="32" ry="5" fill="#DCE5EC" />

        {/* Left & Right Ear Tufts (Geometric Owl-Fox) */}
        <path d="M26 42L20 18L44 28Z" fill="#46A302" />
        <path d="M94 42L100 18L76 28Z" fill="#46A302" />
        <path d="M29 38L25 24L40 30Z" fill="#FFC800" />
        <path d="M91 38L95 24L80 30Z" fill="#FFC800" />

        {/* Sprout Leaf Crest */}
        <path
          d="M60 22C60 12 69 7 75 11C73 19 66 23 60 22Z"
          fill="#58CC02"
          stroke="#46A302"
          strokeWidth="2"
        />
        <path
          d="M60 22C54 22 48 18 46 12C53 10 59 15 60 22Z"
          fill="#7CE827"
          stroke="#46A302"
          strokeWidth="2"
        />

        {/* Body */}
        <rect x="26" y="34" width="68" height="68" rx="34" fill="#58CC02" />
        <path
          d="M26 70C26 88.7777 41.2223 102 60 102C78.7777 102 94 88.7777 94 70V68H26V70Z"
          fill="#46A302"
          fillOpacity="0.24"
        />

        {/* Belly / Face Mask */}
        <ellipse cx="60" cy="79" rx="22" ry="18" fill="#FFFFFF" />
        <circle cx="44" cy="54" r="15" fill="#FFFFFF" />
        <circle cx="76" cy="54" r="15" fill="#FFFFFF" />
        <rect x="43" y="45" width="34" height="22" fill="#FFFFFF" />

        {/* Cheering Wings / Paws */}
        {isCheering ? (
          <>
            <path
              d="M26 62C14 54 11 40 18 34C24 38 28 48 29 58Z"
              fill="#46A302"
            />
            <path
              d="M94 62C106 54 109 40 102 34C96 38 92 48 91 58Z"
              fill="#46A302"
            />
          </>
        ) : isThinking ? (
          <>
            <path
              d="M26 66C18 68 15 78 21 84C26 84 29 76 29 68Z"
              fill="#46A302"
            />
            {/* Raised thinking paw near chin */}
            <path
              d="M92 66C99 68 98 80 86 80C80 80 76 74 79 68Z"
              fill="#46A302"
            />
          </>
        ) : (
          <>
            <path
              d="M26 64C18 68 16 80 22 86C27 86 29 76 29 67Z"
              fill="#46A302"
            />
            <path
              d="M94 64C102 68 104 80 98 86C93 86 91 76 91 67Z"
              fill="#46A302"
            />
          </>
        )}

        {/* Eyes */}
        {isCheering ? (
          <>
            <path
              d="M38 55C40 49 48 49 50 55"
              stroke="#1E293B"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M70 55C72 49 80 49 82 55"
              stroke="#1E293B"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        ) : isThinking ? (
          <>
            <circle cx="44" cy="54" r="6.5" fill="#1E293B" />
            <circle cx="42" cy="51.5" r="2.2" fill="#FFFFFF" />
            <circle cx="76" cy="52" r="6.5" fill="#1E293B" />
            <circle cx="75" cy="49.5" r="2.2" fill="#FFFFFF" />
            {/* Raised eyebrow */}
            <path
              d="M68 41C73 38 80 39 84 42"
              stroke="#46A302"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="44" cy="54" r="7" fill="#1E293B" />
            <circle cx="46" cy="51.5" r="2.5" fill="#FFFFFF" />
            <circle cx="76" cy="54" r="7" fill="#1E293B" />
            <circle cx="78" cy="51.5" r="2.5" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="34" cy="63" rx="4.5" ry="2.5" fill="#FF8C8C" fillOpacity="0.65" />
        <ellipse cx="86" cy="63" rx="4.5" ry="2.5" fill="#FF8C8C" fillOpacity="0.65" />

        {/* Beak / Nose & Mouth */}
        <path d="M55 60H65L60 67Z" fill="#FFC800" stroke="#E5A400" strokeWidth="1.5" strokeLinejoin="round" />
        {isCheering ? (
          <path
            d="M52 69C54 76 66 76 68 69Z"
            fill="#FF4B4B"
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ) : isThinking ? (
          <path
            d="M55 71H64"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M54 69C56.5 73 63.5 73 66 69"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}

        {/* Feet */}
        <rect x="42" y="99" width="12" height="7" rx="3.5" fill="#FFC800" />
        <rect x="66" y="99" width="12" height="7" rx="3.5" fill="#FFC800" />
      </svg>
    </motion.div>
  );
}
