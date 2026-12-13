import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

export type LoadingSize = 'sm' | 'md' | 'lg';

export interface LoadingProps {
  size?: LoadingSize;
  text?: string;
  fullPage?: boolean;
  className?: string;
}

const sizeStyles: Record<LoadingSize, { icon: number; text: string; gap: string }> = {
  sm: { icon: 16, text: 'text-sm', gap: 'gap-1.5' },
  md: { icon: 24, text: 'text-base', gap: 'gap-2' },
  lg: { icon: 32, text: 'text-lg', gap: 'gap-2.5' },
};

export function Loading({
  size = 'md',
  text,
  fullPage = false,
  className,
}: LoadingProps) {
  const { icon: iconSize, text: textStyle, gap } = sizeStyles[size];

  const content = (
    <div
      className={clsx(
        'inline-flex items-center justify-center',
        gap,
        className
      )}
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <Loader2
        size={iconSize}
        className="animate-spin text-blue-600"
        aria-hidden="true"
      />
      {text && (
        <span className={clsx(textStyle, 'text-slate-600')}>
          {text}
        </span>
      )}
      <span className="sr-only">{text || 'Loading...'}</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}
