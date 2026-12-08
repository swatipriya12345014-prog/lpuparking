import React from 'react';
import { Bell, CheckCircle2, Compass, Layers, MapPin, Navigation } from 'lucide-react';

export const HeroPhoneIllustration: React.FC = () => (
  <div className="relative mx-auto w-full max-w-[330px] select-none">
    {/* Soft ambient glow */}
    <div
      aria-hidden="true"
      className="absolute -inset-4 rounded-[2.5rem] bg-electric-500/10 blur-2xl dark:bg-electric-500/20"
    />

    {/* Phone Frame */}
    <div className="relative rounded-[2.3rem] border-[6px] border-slate-900 bg-white p-3.5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
      {/* Speaker Notch */}
      <div className="mx-auto mb-3 h-1.5 w-20 rounded-full bg-slate-200 dark:bg-slate-700" />

      {/* App Header inside Phone */}
      <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-electric-600 text-xs font-extrabold text-white">
            P
          </span>
          <div>
            <p className="text-[11px] font-bold text-slate-900 dark:text-white">
              Where Did I Park?
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Active Session</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-parkgreen-50 px-2 py-0.5 text-[10px] font-semibold text-parkgreen-700 dark:bg-parkgreen-600/20 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          Saved
        </span>
      </div>

      {/* Stylized Mini Map Canvas */}
      <div className="relative mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-950">
        <svg
          viewBox="0 0 260 120"
          className="h-28 w-full"
          role="img"
          aria-label="Illustration of a smartphone map showing a parked vehicle pin"
        >
          <rect width="260" height="120" rx="10" className="fill-slate-100 dark:fill-slate-900" />
          <path d="M0 32 H260 M0 82 H260 M64 0 V120 M188 0 V120" className="stroke-white dark:stroke-slate-800" strokeWidth="6" />
          <path
            d="M42 96 C82 94, 118 66, 178 46"
            className="stroke-electric-600"
            strokeWidth="3.5"
            strokeDasharray="6 4"
            fill="none"
          />
          <circle cx="42" cy="96" r="7" className="fill-electric-600 stroke-white" strokeWidth="2.5" />
          <g transform="translate(178, 46)">
            <circle r="14" className="fill-parkgreen-600/20" />
            <circle r="7" className="fill-parkgreen-600 stroke-white" strokeWidth="2.5" />
          </g>
        </svg>
        <div className="mt-1.5 flex items-center justify-between text-[10px] font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-parkgreen-600" />
            Block 34 Basement
          </span>
          <span className="text-electric-600 font-semibold">140 m away</span>
        </div>
      </div>

      {/* Floor / Zone / Row / Slot Grid */}
      <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
        {[
          { label: 'Floor', val: 'B1' },
          { label: 'Zone', val: 'Zone B' },
          { label: 'Row', val: 'R-04' },
          { label: 'Slot', val: 'B1-42' },
        ].map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-slate-200 bg-slate-50 px-1.5 py-2 dark:border-slate-800 dark:bg-slate-800/60"
          >
            <p className="text-[9px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {cell.label}
            </p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">{cell.val}</p>
          </div>
        ))}
      </div>

      {/* Landmark Note */}
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
        <Compass className="h-3.5 w-3.5 shrink-0 text-electric-600" />
        <span className="truncate">Near Pillar P12 &amp; North Elevator</span>
      </div>

      {/* Action Button inside Phone */}
      <div className="mt-3 flex gap-2">
        <div className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-electric-600 py-2 text-xs font-semibold text-white">
          <Navigation className="h-3.5 w-3.5" />
          Navigate Now
        </div>
        <div className="flex items-center justify-center rounded-xl border border-slate-200 px-2.5 py-2 text-slate-600 dark:border-slate-700 dark:text-slate-300">
          <Bell className="h-3.5 w-3.5" />
        </div>
      </div>
    </div>

    {/* Floating Quick Tag */}
    <div className="absolute -bottom-3 -left-4 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 shadow-card sm:flex dark:border-slate-700 dark:bg-slate-800">
      <Layers className="h-4 w-4 text-electric-600" />
      <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
        Works Indoors &amp; Outdoors
      </span>
    </div>
  </div>
);
