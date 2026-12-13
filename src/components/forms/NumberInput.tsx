'use client';

import { useCallback, useId, useMemo, useState, type ChangeEvent, type KeyboardEvent } from 'react';

/**
 * NumberInput - A reusable validated number input component
 * 
 * Features:
 * - Accepts only numeric input
 * - Supports min/max validation
 * - Supports configurable decimal places
 * - Displays validation errors inline
 * - Supports disabled state
 * - Supports keyboard navigation
 * - Displays placeholder text
 * - Full accessibility support
 */

export interface NumberInputProps {
  /** Unique identifier for the input */
  id: string;
  /** Name attribute for form submission */
  name: string;
  /** Label text displayed above the input */
  label: string;
  /** Current value - null represents empty/invalid state */
  value: number | null;
  /** Callback when value changes */
  onChange: (value: number | null) => void;
  /** Minimum allowed value */
  min?: number;
  /** Maximum allowed value */
  max?: number;
  /** Step increment for keyboard navigation and validation */
  step?: number;
  /** Whether to allow decimal numbers - defaults to true */
  allowDecimals?: boolean;
  /** Placeholder text when input is empty */
  placeholder?: string;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** External error message to display */
  error?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Parses a string value to a number, respecting decimal settings
 */
function parseValue(
  inputValue: string,
  allowDecimals: boolean
): number | null {
  if (!inputValue || inputValue.trim() === '') {
    return null;
  }

  // Remove leading/trailing whitespace
  const trimmed = inputValue.trim();

  // Handle negative numbers
  const isNegative = trimmed.startsWith('-');
  const absValue = isNegative ? trimmed.slice(1) : trimmed;

  // For non-decimal input, only allow integers
  if (!allowDecimals) {
    if (!/^\d+$/.test(absValue)) {
      return null;
    }
    const parsed = parseInt(trimmed, 10);
    return isNaN(parsed) ? null : parsed;
  }

  // For decimal input, allow numbers with optional decimal point
  if (!/^\d*\.?\d*$/.test(absValue)) {
    return null;
  }

  // Handle edge case: just a decimal point
  if (trimmed === '.' || trimmed === '-.') {
    return null;
  }

  const parsed = parseFloat(trimmed);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Validates a numeric value against min/max constraints
 */
function validateConstraints(
  value: number,
  min?: number,
  max?: number
): string | null {
  if (min !== undefined && value < min) {
    return `Value must be at least ${min}`;
  }
  if (max !== undefined && value > max) {
    return `Value must be at most ${max}`;
  }
  return null;
}

/**
 * Formats a number for display, handling decimal places
 */
function formatValue(value: number | null, allowDecimals: boolean): string {
  if (value === null) return '';
  if (!allowDecimals) {
    return Math.round(value).toString();
  }
  return value.toString();
}

export function NumberInput({
  id,
  name,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  allowDecimals = true,
  placeholder = '',
  disabled = false,
  error: externalError,
  required = false,
  className = '',
}: NumberInputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  
  const [internalError, setInternalError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState<string>(() => 
    formatValue(value, allowDecimals)
  );

  // Determine decimal places from step
  const decimalPlaces = useMemo(() => {
    if (!allowDecimals) return 0;
    const stepStr = step.toString();
    const decimalIndex = stepStr.indexOf('.');
    if (decimalIndex === -1) return 0;
    return stepStr.length - decimalIndex - 1;
  }, [step, allowDecimals]);

  // Combined error state
  const displayError = externalError || internalError;

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      
      // Allow empty input
      if (inputValue === '') {
        setDisplayValue('');
        setInternalError(null);
        onChange(null);
        return;
      }

      // Allow partial input during typing (e.g., "-", ".", "0.")
      const isPartialInput = 
        inputValue === '-' ||
        inputValue === '.' ||
        inputValue === '-.' ||
        inputValue.endsWith('.') ||
        (allowDecimals && /^\d*\.?\d*$/.test(inputValue) && !inputValue.includes('e'));

      // For partial inputs, update display but don't propagate
      if (isPartialInput && inputValue !== '' && !inputValue.match(/^-?\d+$/)) {
        if (allowDecimals) {
          setDisplayValue(inputValue);
          return;
        }
      }

      const parsedValue = parseValue(inputValue, allowDecimals);

      if (parsedValue === null) {
        setDisplayValue(inputValue);
        setInternalError('Please enter a valid number');
        onChange(null);
        return;
      }

      // Validate constraints
      const constraintError = validateConstraints(parsedValue, min, max);
      setInternalError(constraintError);
      
      setDisplayValue(inputValue);
      onChange(parsedValue);
    },
    [allowDecimals, min, max, onChange]
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    
    // Format the value on blur
    if (value !== null) {
      // Round to appropriate decimal places
      const roundedValue = allowDecimals
        ? Number(value.toFixed(decimalPlaces))
        : Math.round(value);
      
      setDisplayValue(formatValue(roundedValue, allowDecimals));
      
      // Re-validate on blur
      const constraintError = validateConstraints(value, min, max);
      setInternalError(constraintError);
    } else if (required && displayValue.trim() === '') {
      setInternalError('This field is required');
    }
  }, [value, allowDecimals, decimalPlaces, min, max, required, displayValue]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    // Clear internal error on focus to allow re-entry
    if (!externalError) {
      setInternalError(null);
    }
  }, [externalError]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      // Handle keyboard navigation
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        
        const currentValue = value ?? min ?? 0;
        const delta = e.key === 'ArrowUp' ? step : -step;
        let newValue = currentValue + delta;

        // Round to decimal places
        if (allowDecimals) {
          newValue = Number(newValue.toFixed(decimalPlaces));
        } else {
          newValue = Math.round(newValue);
        }

        // Apply min/max constraints
        if (min !== undefined && newValue < min) {
          newValue = min;
        }
        if (max !== undefined && newValue > max) {
          newValue = max;
        }

        setDisplayValue(formatValue(newValue, allowDecimals));
        setInternalError(validateConstraints(newValue, min, max));
        onChange(newValue);
      }

      // Handle Enter key to commit and blur
      if (e.key === 'Enter') {
        e.currentTarget.blur();
      }
    },
    [disabled, value, step, allowDecimals, decimalPlaces, min, max, onChange]
  );

  // Input styling based on state
  const inputClasses = useMemo(() => {
    const baseClasses = [
      'w-full',
      'px-3 py-3',
      'text-base',
      'font-normal',
      'leading-relaxed',
      'rounded-lg',
      'border',
      'transition-colors',
      'duration-150',
      'focus:outline-none',
      'focus:ring-2',
      'focus:ring-offset-0',
      'min-h-[44px]', // Minimum touch target size
      'tabular-nums', // For number alignment
    ];

    if (disabled) {
      return [
        ...baseClasses,
        'bg-slate-100',
        'border-slate-200',
        'text-slate-400',
        'cursor-not-allowed',
      ].join(' ');
    }

    if (displayError) {
      return [
        ...baseClasses,
        'bg-white',
        'border-red-400',
        'text-slate-900',
        'focus:border-red-500',
        'focus:ring-red-200',
      ].join(' ');
    }

    return [
      ...baseClasses,
      'bg-white',
      'border-slate-300',
      'text-slate-900',
      'placeholder:text-slate-400',
      'focus:border-blue-500',
      'focus:ring-blue-200',
      'hover:border-slate-400',
    ].join(' ');
  }, [disabled, displayError]);

  const labelClasses = useMemo(() => {
    const base = [
      'block',
      'text-sm',
      'font-medium',
      'mb-1.5',
    ];

    if (disabled) {
      return [...base, 'text-slate-400'].join(' ');
    }

    return [...base, 'text-slate-700'].join(' ');
  }, [disabled]);

  return (
    <div className={`${className}`}>
      <label htmlFor={inputId} className={labelClasses}>
        {label}
        {required && (
          <span className="text-red-500 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        type="text"
        inputMode={allowDecimals ? 'decimal' : 'numeric'}
        id={inputId}
        name={name}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        aria-invalid={displayError ? 'true' : 'false'}
        aria-describedby={displayError ? errorId : undefined}
        className={inputClasses}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
      />
      {displayError && (
        <p
          id={errorId}
          className="mt-1.5 text-sm text-red-600"
          role="alert"
        >
          {displayError}
        </p>
      )}
    </div>
  );
}

export default NumberInput;
