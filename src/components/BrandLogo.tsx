interface BrandLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md';
}

export function BrandLogo({ showWordmark = true, size = 'sm' }: BrandLogoProps) {
  const dim = size === 'md' ? 'h-10 w-10' : 'h-8 w-8';

  return (
    <span className="inline-flex items-center gap-3">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${dim} shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill="#111111"
          stroke="#2A2A2A"
          strokeWidth="2.5"
        />
        <path
          d="M15 20V44M15 32H29M29 20V44"
          stroke="#F5F5F5"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 44V20L43 33L50 20V44"
          stroke="#C8FF00"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="14" r="3" fill="#C8FF00" />
      </svg>

      {showWordmark && (
        <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[#F5F5F5]">
          HARSHAL<span className="text-[#C8FF00]">.AI</span>
        </span>
      )}
    </span>
  );
}
