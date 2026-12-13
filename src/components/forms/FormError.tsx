'use client';

import { HTMLAttributes, ReactNode, forwardRef, useState } from 'react';
import { Alert, type AlertVariant } from '@/components/common/Alert';
import { clsx } from 'clsx';

/**
 * FormError - A component for displaying form validation errors with alerts
 * 
 * Features:
 * - Displays single or multiple validation errors
 * - Supports dismissible alerts
 * - Customizable variant (error, warning, etc.)
 * - Integrates with Alert component for consistent styling
 * - Full accessibility support with ARIA attributes
 * - Optional title for error groups
 */

export type FormErrorVariant = 'error' | 'warning' | 'info';

export interface FormErrorProps extends HTMLAttributes<HTMLDivElement> {
  /** Error message(s) to display - string or array of strings */
  error?: string | string[] | null;
  /** Optional title for the error alert */
  title?: string;
  /** Variant style for the alert (defaults to 'error') */
  variant?: FormErrorVariant;
  /** Whether the alert can be dismissed by the user */
  dismissible?: boolean;
  /** Callback when the alert is dismissed */
  onDismiss?: () => void;
  /** Whether to show the error (useful for conditional rendering) */
  show?: boolean;
  /** ID for linking form fields with aria-describedby */
  errorId?: string;
}

/**
 * Maps FormError variants to Alert variants
 */
const variantMap: Record<FormErrorVariant, AlertVariant> = {
  error: 'error',
  warning: 'warning',
  info: 'info',
};

/**
 * Formats error messages - handles both single strings and arrays
 */
function formatErrorMessage(error: string | string[] | null | undefined): ReactNode {
  if (!error) return null;

  if (Array.isArray(error)) {
    if (error.length === 0) return null;
    if (error.length === 1) return error[0];
    
    return (
      <ul className="list-disc list-inside space-y-1">
        {error.map((msg, index) => (
          <li key={index}>{msg}</li>
        ))}
      </ul>
    );
  }

  return error;
}

/**
 * FormError Component
 * 
 * Usage:
 * ```tsx
 * <FormError 
 *   error={errors.email}
 *   title="Email Error"
 *   dismissible
 *   onDismiss={() => setErrors(prev => ({ ...prev, email: null }))}
 * />
 * ```
 * 
 * With multiple errors:
 * ```tsx
 * <FormError 
 *   error={['Email is required', 'Email must be valid']}
 *   variant="error"
 * />
 * ```
 */
export const FormError = forwardRef<HTMLDivElement, FormErrorProps>(
  (
    {
      error,
      title,
      variant = 'error',
      dismissible = false,
      onDismiss,
      show = true,
      errorId,
      className,
      ...props
    },
    ref
  ) => {
    const [isDismissed, setIsDismissed] = useState(false);

    // Determine if error should be displayed
    const hasError = error && error !== null && (
      Array.isArray(error) ? error.length > 0 : Boolean(error)
    );
    const isVisible = show && hasError && !isDismissed;

    if (!isVisible) {
      return null;
    }

    const alertVariant = variantMap[variant];
    const formattedMessage = formatErrorMessage(error);

    const handleDismiss = () => {
      setIsDismissed(true);
      onDismiss?.();
    };

    return (
      <div
        ref={ref}
        className={clsx('w-full', className)}
        {...props}
      >
        <Alert
          variant={alertVariant}
          title={title}
          dismissible={dismissible}
          onDismiss={handleDismiss}
          id={errorId}
          role={variant === 'error' ? 'alert' : 'status'}
          aria-live={variant === 'error' ? 'assertive' : 'polite'}
        >
          {formattedMessage}
        </Alert>
      </div>
    );
  }
);

FormError.displayName = 'FormError';

export default FormError;
