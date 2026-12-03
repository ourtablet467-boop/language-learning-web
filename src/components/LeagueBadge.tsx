import { LEAGUE_TIERS } from '../data/coursesData';
import { LeagueTierId } from '../types/language';

interface LeagueBadgeProps {
  tierId: LeagueTierId;
  size?: number;
  locked?: boolean;
}

export function LeagueBadge({
  tierId,
  size = 64,
  locked = false,
}: LeagueBadgeProps) {
  const tier = LEAGUE_TIERS.find((t) => t.id === tierId) || LEAGUE_TIERS[0];
  const primary = locked ? '#CBD5E1' : tier.primaryColor;
  const secondary = locked ? '#94A3B8' : tier.secondaryColor;
  const accent = locked ? '#E2E8F0' : tier.accentColor;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${tier.name} League Badge`}
    >
      {/* Outer 3D Shield */}
      <path
        d="M40 6L68 17V39C68 56.5 55.5 68.8 40 74C24.5 68.8 12 56.5 12 39V17L40 6Z"
        fill={secondary}
      />
      <path
        d="M40 8.5L65 18.5V38.5C65 54 53.8 65.2 40 70C26.2 65.2 15 54 15 38.5V18.5L40 8.5Z"
        fill={primary}
      />
      {/* Left Facet Highlight */}
      <path
        d="M40 8.5L15 18.5V38.5C15 54 26.2 65.2 40 70V8.5Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />
      {/* Inner Faceted Emblem */}
      <path
        d="M40 19L55 25V39C55 48.5 48.5 55.8 40 59.5C31.5 55.8 25 48.5 25 39V25L40 19Z"
        fill={secondary}
        fillOpacity="0.35"
        stroke={accent}
        strokeWidth="2"
      />

      {/* Tier Center Icon */}
      {tierId === 'infinity' ? (
        <path
          d="M29 40C29 36.7 31.7 34 35 34C37.6 34 39.2 36 40 40C40.8 44 42.4 46 45 46C48.3 46 51 43.3 51 40C51 36.7 48.3 34 45 34C42.4 34 40.8 36 40 40C39.2 44 37.6 46 35 46C31.7 46 29 43.3 29 40Z"
          stroke={accent}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      ) : tierId === 'diamond' || tierId === 'platinum' ? (
        <path
          d="M40 27L50 38L40 51L30 38L40 27Z"
          fill={accent}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      ) : (
        <path
          d="M40 26L43.6 34.2L52.5 35.1L45.8 41.1L47.7 49.9L40 45.3L32.3 49.9L34.2 41.1L27.5 35.1L36.4 34.2L40 26Z"
          fill={accent}
        />
      )}
    </svg>
  );
}
