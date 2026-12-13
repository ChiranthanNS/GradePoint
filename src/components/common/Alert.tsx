import { HTMLAttributes, ReactNode, forwardRef } from 'react';
import { LucideIcon, Info, CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';
import { clsx } from 'clsx';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  icon?: LucideIcon;
  dismissible?: boolean;
  onDismiss?: () => void;
  children: ReactNode;
}

interface VariantConfig {
  container: string;
  icon: LucideIcon;
  iconColor: string;
  titleColor: string;
  descriptionColor: string;
}

const variantConfigs: Record<AlertVariant, VariantConfig> = {
  info: {
    container: 'bg-blue-50 border-blue-200',
    icon: Info,
    iconColor: 'text-blue-500',
    titleColor: 'text-blue-800',
    descriptionColor: 'text-blue-700',
  },
  success: {
    container: 'bg-green-50 border-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-500',
    titleColor: 'text-green-800',
    descriptionColor: 'text-green-700',
  },
  warning: {
    container: 'bg-amber-50 border-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    titleColor: 'text-amber-800',
    descriptionColor: 'text-amber-700',
  },
  error: {
    container: 'bg-red-50 border-red-200',
    icon: XCircle,
    iconColor: 'text-red-500',
    titleColor: 'text-red-800',
    descriptionColor: 'text-red-700',
  },
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = 'info',
      title,
      icon: CustomIcon,
      dismissible = false,
      onDismiss,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const config = variantConfigs[variant];
    const IconComponent = CustomIcon || config.icon;

    return (
      <div
        ref={ref}
        role="alert"
        aria-live="polite"
        className={clsx(
          'rounded-lg border p-4',
          config.container,
          className
        )}
        {...props}
      >
        <div className="flex gap-3">
          <IconComponent
            size={20}
            className={clsx('flex-shrink-0 mt-0.5', config.iconColor)}
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            {title && (
              <h4 className={clsx('font-semibold text-sm', config.titleColor)}>
                {title}
              </h4>
            )}
            <div className={clsx('text-sm', config.descriptionColor, title && 'mt-1')}>
              {children}
            </div>
          </div>
          {dismissible && (
            <button
              type="button"
              onClick={onDismiss}
              className={clsx(
                'flex-shrink-0 p-1 rounded-md transition-colors',
                'hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                config.iconColor
              )}
              aria-label="Dismiss alert"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

Alert.displayName = 'Alert';
