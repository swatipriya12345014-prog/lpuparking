import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] min-h-[44px]',
  {
    variants: {
      variant: {
        primary:
          'bg-brandnavy-700 text-white shadow-sm hover:bg-brandnavy-800 dark:bg-electric-600 dark:hover:bg-electric-500',
        success:
          'bg-parkgreen-600 text-white shadow-sm hover:bg-parkgreen-700',
        secondary:
          'border border-iceblue-200 bg-iceblue-50 text-brandnavy-700 shadow-xs hover:bg-iceblue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
        ghost:
          'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
        danger:
          'bg-red-600 text-white shadow-sm hover:bg-red-700',
        outlineDanger:
          'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300',
      },
      size: {
        sm: 'px-3 py-1.5 text-xs min-h-[38px]',
        md: 'px-4 py-2.5 text-sm',
        lg: 'px-6 py-3 text-base min-h-[48px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = 'Button';
