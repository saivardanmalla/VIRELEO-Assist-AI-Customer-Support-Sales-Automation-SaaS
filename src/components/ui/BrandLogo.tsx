import { cn } from '../../lib/utils';

interface BrandLogoProps {
  compact?: boolean;
  showProduct?: boolean;
  className?: string;
  inverted?: boolean;
}

export function BrandLogo({
  compact = false,
  showProduct = false,
  className,
  inverted = false,
}: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none', className)}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Original VIRELEO architectural V + routing chevron emblem */}
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="6"
          className={cn(
            inverted
              ? 'fill-white/10 stroke-white/25'
              : 'fill-[#123047] dark:fill-[#0D9AA9]/15 stroke-[#123047] dark:stroke-[#0D9AA9]/40'
          )}
          strokeWidth="1.25"
        />
        <path
          d="M7.5 8.5L12.6 19.5H15.4L20.5 8.5"
          stroke={inverted ? '#FFFFFF' : '#FFFFFF'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 12.2L14 16.8L16.4 12.2"
          stroke="#0D9AA9"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!compact && (
        <span
          className={cn(
            'font-display text-[15px] font-bold tracking-[0.04em] leading-none',
            inverted ? 'text-white' : 'text-[#123047] dark:text-[#EDF2F7]'
          )}
        >
          VIRELEO
          {showProduct && (
            <span
              className={cn(
                'ml-1.5 font-medium tracking-normal',
                inverted ? 'text-white/75' : 'text-[#087E8B] dark:text-[#0D9AA9]'
              )}
            >
              Assist
            </span>
          )}
        </span>
      )}
    </span>
  );
}
