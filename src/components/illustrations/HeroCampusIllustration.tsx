import React from 'react';
import { CheckCircle2, MapPin } from 'lucide-react';

/**
 * Scenic campus parking illustration inspired by the Welcome screen in the Figma prototype:
 * campus skyline, lush trees, asphalt bay, parked blue car, and glowing blue location pin.
 */
export const HeroCampusIllustration: React.FC = () => (
  <div className="relative mx-auto w-full max-w-[460px] select-none">
    <div className="overflow-hidden rounded-[2rem] border border-iceblue-200 bg-gradient-to-b from-iceblue-50 via-white to-iceblue-100 p-4 shadow-card dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
      {/* Top Mini App Chrome */}
      <div className="mb-3 flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#d95d24] text-[10px] font-black text-white">
            LPU
          </span>
          <span className="text-xs font-extrabold text-brandnavy-700 dark:text-white">
            Where Did I Park?
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-parkgreen-50 px-2.5 py-0.5 text-[11px] font-bold text-parkgreen-700 dark:bg-parkgreen-600/20 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          Zone A • Slot A3
        </span>
      </div>

      {/* Campus & Car Vector Scene */}
      <svg
        viewBox="0 0 420 270"
        className="h-auto w-full rounded-2xl"
        role="img"
        aria-label="Campus parking scene showing a blue car parked under a location pin in front of university buildings"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id="carBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="420" height="270" rx="18" fill="url(#skyGrad)" />
        {/* Soft clouds */}
        <ellipse cx="82" cy="52" rx="36" ry="14" fill="#FFFFFF" fillOpacity="0.8" />
        <ellipse cx="335" cy="46" rx="44" ry="15" fill="#FFFFFF" fillOpacity="0.8" />

        {/* Campus Buildings */}
        <g opacity="0.9">
          <rect x="28" y="102" width="76" height="82" rx="6" fill="#CBD5E1" />
          <rect x="38" y="114" width="14" height="16" rx="2" fill="#94A3B8" />
          <rect x="58" y="114" width="14" height="16" rx="2" fill="#94A3B8" />
          <rect x="78" y="114" width="14" height="16" rx="2" fill="#94A3B8" />
          <rect x="38" y="140" width="14" height="16" rx="2" fill="#94A3B8" />
          <rect x="58" y="140" width="14" height="16" rx="2" fill="#94A3B8" />

          <rect x="114" y="88" width="96" height="96" rx="8" fill="#E2E8F0" />
          <path d="M114 96 H210" stroke="#CBD5E1" strokeWidth="4" />
          <rect x="130" y="106" width="64" height="22" rx="3" fill="#93C5FD" />
          <rect x="148" y="142" width="28" height="42" rx="4" fill="#64748B" />

          <rect x="295" y="96" width="94" height="88" rx="8" fill="#CBD5E1" />
          <rect x="308" y="110" width="20" height="18" rx="3" fill="#94A3B8" />
          <rect x="336" y="110" width="20" height="18" rx="3" fill="#94A3B8" />
          <rect x="364" y="110" width="14" height="18" rx="3" fill="#94A3B8" />
        </g>

        {/* Campus Trees */}
        <g>
          <rect x="22" y="164" width="6" height="20" fill="#78350F" />
          <circle cx="25" cy="154" r="18" fill="#22C55E" />
          <rect x="260" y="160" width="7" height="24" fill="#78350F" />
          <circle cx="263" cy="146" r="22" fill="#16A34A" />
          <rect x="390" y="162" width="6" height="22" fill="#78350F" />
          <circle cx="393" cy="150" r="19" fill="#22C55E" />
        </g>

        {/* Parking Asphalt Ground */}
        <rect x="0" y="182" width="420" height="88" fill="#475569" />
        <rect x="0" y="182" width="420" height="6" fill="#94A3B8" />
        {/* Parking Bay Lines */}
        <line x1="125" y1="194" x2="96" y2="264" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="295" y1="194" x2="324" y2="264" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />

        {/* Pulsing Pin Shadow */}
        <ellipse cx="210" cy="186" rx="42" ry="8" fill="#0F172A" fillOpacity="0.25" />

        {/* Giant Blue Map Pin above Car */}
        <g transform="translate(210, 86)">
          <circle cx="0" cy="0" r="36" fill="#3B82F6" fillOpacity="0.16" />
          <path
            d="M0 -34 C-19 -34 -34 -19 -34 0 C-34 25 0 56 0 56 C0 56 34 25 34 0 C34 -19 19 -34 0 -34 Z"
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
          <circle cx="0" cy="-2" r="12" fill="#FFFFFF" />
        </g>

        {/* Front-Facing Modern Blue Car */}
        <g transform="translate(148, 154)">
          {/* Car Shadow */}
          <ellipse cx="62" cy="82" rx="60" ry="10" fill="#0F172A" fillOpacity="0.45" />
          {/* Tires */}
          <rect x="8" y="60" width="18" height="20" rx="5" fill="#0F172A" />
          <rect x="98" y="60" width="18" height="20" rx="5" fill="#0F172A" />
          {/* Cabin */}
          <path
            d="M22 22 C26 6 38 2 62 2 C86 2 98 6 102 22 L110 38 H14 Z"
            fill="url(#carBody)"
          />
          {/* Windshield */}
          <path
            d="M28 22 C31 11 40 8 62 8 C84 8 93 11 96 22 L101 34 H23 Z"
            fill="#BFDBFE"
          />
          {/* Mirrors */}
          <rect x="4" y="28" width="12" height="7" rx="3.5" fill="#1D4ED8" />
          <rect x="108" y="28" width="12" height="7" rx="3.5" fill="#1D4ED8" />
          {/* Lower Bumper Body */}
          <rect x="8" y="34" width="108" height="34" rx="12" fill="url(#carBody)" />
          {/* Headlights */}
          <rect x="14" y="42" width="18" height="10" rx="4" fill="#FEF08A" />
          <rect x="92" y="42" width="18" height="10" rx="4" fill="#FEF08A" />
          {/* Grille */}
          <rect x="42" y="46" width="40" height="12" rx="5" fill="#0F172A" />
          <rect x="48" y="60" width="28" height="6" rx="2" fill="#E2E8F0" />
        </g>
      </svg>

      {/* Bottom Pill Caption */}
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-white/90 px-4 py-2.5 text-xs shadow-xs dark:bg-slate-800/80">
        <span className="inline-flex items-center gap-1.5 font-bold text-brandnavy-700 dark:text-white">
          <MapPin className="h-4 w-4 text-electric-600" />
          Student Parking • Block 34
        </span>
        <span className="font-semibold text-parkgreen-600 dark:text-emerald-400">
          Pin &amp; Slot Saved
        </span>
      </div>
    </div>
  </div>
);
