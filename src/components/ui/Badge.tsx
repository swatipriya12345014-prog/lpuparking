import React from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'blue' | 'green' | 'amber' | 'red' | 'slate';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  blue: 'bg-electric-50 text-electric-700 border border-electric-100 dark:bg-electric-600/20 dark:text-blue-300 dark:border-blue-800/50',
  green: 'bg-parkgreen-50 text-parkgreen-700 border border-parkgreen-100 dark:bg-parkgreen-600/20 dark:text-emerald-300 dark:border-emerald-800/50',
  amber: 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/40',
  red: 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/40',
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export const Badge: React.FC<{
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}> = ({ variant = 'default', className, children }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
      VARIANT_CLASSES[variant],
      className
    )}
  >
    {children}
  </span>
);
