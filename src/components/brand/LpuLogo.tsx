import React from 'react';

export const LpuBrandLogo: React.FC<{
  compact?: boolean;
  subtitle?: string;
}> = ({ compact = false, subtitle = 'Park Smart. Remember Easy. Find Faster.' }) => (
  <div className="flex items-center gap-2.5">
    {/* Stylized Campus Crest Mark inspired by the Figma LPU header */}
    <span
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e06324] to-[#c2410c] text-white shadow-sm"
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.9" />
        <path
          d="M5 16h22M16 5c3.5 3.2 5.2 6.9 5.2 11S19.5 23.8 16 27M16 5c-3.5 3.2-5.2 6.9-5.2 11S12.5 23.8 16 27"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
    <div className="leading-tight">
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-extrabold tracking-wider text-[#d95d24]">LPU</span>
        <span className="text-slate-300 dark:text-slate-600">•</span>
        <span className="text-sm font-extrabold tracking-tight text-brandnavy-700 sm:text-base dark:text-white">
          Where Did I Park?
        </span>
      </div>
      {!compact && (
        <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {subtitle}
        </span>
      )}
    </div>
  </div>
);
