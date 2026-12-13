import { clsx } from 'clsx';
import { AlertTriangle } from 'lucide-react';
import { Tooltip } from './Tooltip';

export type BadgeSize = 'sm' | 'md' | 'lg';

export interface UnverifiedBadgeProps {
  /** Size variant of the badge */
  size?: BadgeSize;
  /** Whether to show a tooltip with explanation */
  showTooltip?: boolean;
  /** Additional CSS classes */
  className?: string;
}

const sizeConfigs: Record<BadgeSize, { container: string; icon: number; text: string }> = {
  sm: {
    container: 'px-2 py-0.5 gap-1',
    icon: 12,
    text: 'text-xs',
  },
  md: {
    container: 'px-2.5 py-1 gap-1.5',
    icon: 14,
    text: 'text-sm',
  },
  lg: {
    container: 'px-3 py-1.5 gap-2',
    icon: 16,
    text: 'text-base',
  },
};

const tooltipContent =
  'This result is based on unverified policy data and may not reflect official academic calculations.';

/**
 * Badge component to indicate unverified/unofficial status.
 * Displays "UNOFFICIAL" label with amber/warning color scheme.
 * Supports optional tooltip for additional context.
 */
export function UnverifiedBadge({
  size = 'md',
  showTooltip = true,
  className,
}: UnverifiedBadgeProps) {
  const config = sizeConfigs[size];

  const badge = (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center',
        'rounded-md border',
        'bg-amber-100 text-amber-800 border-amber-300',
        config.container,
        config.text,
        'font-medium',
        className
      )}
    >
      <AlertTriangle size={config.icon} aria-hidden="true" />
      <span>UNOFFICIAL</span>
    </span>
  );

  if (showTooltip) {
    return (
      <Tooltip content={tooltipContent} position="top">
        {badge}
      </Tooltip>
    );
  }

  return badge;
}
