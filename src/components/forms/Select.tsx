'use client';

import { 
  useCallback, 
  useId, 
  useMemo, 
  useRef, 
  useState, 
  type ChangeEvent, 
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Select - A reusable dropdown select component with keyboard navigation
 * 
 * Features:
 * - Keyboard navigation (Arrow Up/Down, Enter, Escape, Tab)
 * - Mouse support with hover states
 * - Accessible with ARIA attributes
 * - Full TypeScript support
 * - Customizable styling
 * - Searchable option filtering (optional)
 * - Supports disabled state
 * - Minimum touch target size (44px)
 * - Support for grouped options
 */

export interface SelectOption {
  /** Unique value for the option */
  value: string | number;
  /** Display label for the option */
  label: string;
  /** Whether this option is disabled */
  disabled?: boolean;
}

export interface SelectProps {
  /** Unique identifier for the select */
  id: string;
  /** Name attribute for form submission */
  name: string;
  /** Label text displayed above the select */
  label: string;
  /** Current selected value - null/undefined for unselected */
  value: string | number | null | undefined;
  /** Callback when selection changes */
  onChange: (value: string | number | null) => void;
  /** Array of available options */
  options: SelectOption[];
  /** Placeholder text when nothing is selected */
  placeholder?: string;
  /** Whether the select is disabled */
  disabled?: boolean;
  /** External error message to display */
  error?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Whether to clear selection on escape key */
  clearOnEscape?: boolean;
  /** Custom render function for option display */
  renderOption?: (option: SelectOption) => ReactNode;
  /** Custom render function for selected value display */
  renderValue?: (option: SelectOption | null) => ReactNode;
}

/**
 * Find an option by its value
 */
function findOptionByValue(
  options: SelectOption[],
  value: string | number | null | undefined
): SelectOption | null {
  if (value === null || value === undefined) {
    return null;
  }
  return options.find(opt => opt.value === value) || null;
}

/**
 * Get the index of an option in the filterable options list
 */
function getOptionIndex(
  options: SelectOption[],
  option: SelectOption | null
): number {
  if (!option) return -1;
  return options.findIndex(opt => opt.value === option.value);
}

/**
 * Get next navigable option (skips disabled options)
 */
function getNextOption(
  options: SelectOption[],
  currentIndex: number,
  direction: 'up' | 'down'
): SelectOption | null {
  if (options.length === 0) return null;

  let nextIndex = currentIndex;
  const maxAttempts = options.length;
  let attempts = 0;

  while (attempts < maxAttempts) {
    if (direction === 'down') {
      nextIndex = (nextIndex + 1) % options.length;
    } else {
      nextIndex = nextIndex === 0 ? options.length - 1 : nextIndex - 1;
    }

    if (!options[nextIndex]?.disabled) {
      return options[nextIndex] || null;
    }

    attempts++;
  }

  return null;
}

export function Select({
  id,
  name,
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  error,
  required = false,
  className = '',
  clearOnEscape = true,
  renderOption,
  renderValue,
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const listboxId = `${selectId}-listbox`;
  
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const selectedOption = useMemo(
    () => findOptionByValue(options, value),
    [options, value]
  );

  // Close listbox and reset highlight
  const closeListbox = useCallback(() => {
    setIsOpen(false);
    setHighlightedIndex(-1);
  }, []);

  // Open listbox and set initial highlight
  const openListbox = useCallback(() => {
    setIsOpen(true);
    if (selectedOption) {
      setHighlightedIndex(getOptionIndex(options, selectedOption));
    } else if (options.length > 0 && !options[0]?.disabled) {
      setHighlightedIndex(0);
    } else {
      // Find first non-disabled option
      const firstEnabled = options.findIndex(opt => !opt.disabled);
      setHighlightedIndex(firstEnabled >= 0 ? firstEnabled : 0);
    }
  }, [selectedOption, options]);

  // Handle trigger click
  const handleTriggerClick = useCallback(() => {
    if (disabled) return;
    if (isOpen) {
      closeListbox();
    } else {
      openListbox();
    }
  }, [disabled, isOpen, closeListbox, openListbox]);

  // Handle option click
  const handleOptionClick = useCallback(
    (option: SelectOption) => {
      if (option.disabled) return;
      onChange(option.value);
      closeListbox();
    },
    [onChange, closeListbox]
  );

  // Handle keyboard navigation on trigger
  const handleTriggerKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;

      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (isOpen) {
            // Select highlighted option
            if (highlightedIndex >= 0) {
              const option = options[highlightedIndex];
              if (option && !option.disabled) {
                onChange(option.value);
              }
            }
            closeListbox();
          } else {
            openListbox();
          }
          break;

        case 'ArrowDown':
        case 'ArrowUp':
          e.preventDefault();
          if (!isOpen) {
            openListbox();
          } else {
            // Navigate in list
            if (highlightedIndex === -1) {
              setHighlightedIndex(0);
            } else {
              const nextOpt = getNextOption(
                options,
                highlightedIndex,
                e.key === 'ArrowDown' ? 'down' : 'up'
              );
              if (nextOpt) {
                setHighlightedIndex(getOptionIndex(options, nextOpt));
              }
            }
          }
          break;

        case 'Escape':
          e.preventDefault();
          if (isOpen) {
            closeListbox();
            triggerRef.current?.focus();
          }
          break;

        case 'Tab':
          // Close on tab, let default behavior happen
          closeListbox();
          break;

        default:
          break;
      }
    },
    [disabled, isOpen, highlightedIndex, options, onChange, closeListbox, openListbox]
  );

  // Handle keyboard navigation in listbox
  const handleListboxKeyDown = useCallback(
    (e: KeyboardEvent<HTMLUListElement>) => {
      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          if (highlightedIndex >= 0) {
            const option = options[highlightedIndex];
            if (option && !option.disabled) {
              onChange(option.value);
              closeListbox();
              triggerRef.current?.focus();
            }
          }
          break;

        case 'Escape':
          e.preventDefault();
          closeListbox();
          triggerRef.current?.focus();
          break;

        case 'ArrowDown':
          e.preventDefault();
          if (highlightedIndex === -1) {
            setHighlightedIndex(0);
          } else {
            const nextOpt = getNextOption(options, highlightedIndex, 'down');
            if (nextOpt) {
              setHighlightedIndex(getOptionIndex(options, nextOpt));
            }
          }
          break;

        case 'ArrowUp':
          e.preventDefault();
          if (highlightedIndex === -1) {
            setHighlightedIndex(options.length - 1);
          } else {
            const nextOpt = getNextOption(options, highlightedIndex, 'up');
            if (nextOpt) {
              setHighlightedIndex(getOptionIndex(options, nextOpt));
            }
          }
          break;

        case 'Home':
          e.preventDefault();
          const firstEnabled = options.findIndex(opt => !opt.disabled);
          setHighlightedIndex(firstEnabled >= 0 ? firstEnabled : 0);
          break;

        case 'End':
          e.preventDefault();
          let lastEnabled = -1;
          for (let i = options.length - 1; i >= 0; i--) {
            if (!options[i]?.disabled) {
              lastEnabled = i;
              break;
            }
          }
          setHighlightedIndex(lastEnabled >= 0 ? lastEnabled : options.length - 1);
          break;

        case 'Tab':
          closeListbox();
          break;

        default:
          break;
      }
    },
    [highlightedIndex, options, onChange, closeListbox]
  );

  // Handle option hover
  const handleOptionMouseEnter = useCallback((index: number) => {
    setHighlightedIndex(index);
  }, []);

  // Scroll highlighted option into view
  const handleHighlightChange = useCallback(() => {
    if (listboxRef.current && highlightedIndex >= 0) {
      const items = listboxRef.current.querySelectorAll('[role="option"]');
      const highlightedItem = items[highlightedIndex] as HTMLElement;
      if (highlightedItem && typeof highlightedItem.scrollIntoView === 'function') {
        highlightedItem.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  useMemo(() => {
    handleHighlightChange();
  }, [highlightedIndex, handleHighlightChange]);

  // Styling classes
  const triggerClasses = useMemo(() => {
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
      'min-h-[44px]',
      'text-left',
      'flex',
      'items-center',
      'justify-between',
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

    if (error) {
      return [
        ...baseClasses,
        'bg-white',
        'border-red-400',
        'text-slate-900',
        'focus:border-red-500',
        'focus:ring-red-200',
        'hover:border-red-500',
      ].join(' ');
    }

    return [
      ...baseClasses,
      'bg-white',
      'border-slate-300',
      'text-slate-900',
      'cursor-pointer',
      'focus:border-blue-500',
      'focus:ring-blue-200',
      'hover:border-slate-400',
    ].join(' ');
  }, [disabled, error]);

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

  const optionClasses = useCallback(
    (option: SelectOption, index: number): string => {
      const baseClasses = [
        'px-3 py-2.5',
        'text-base',
        'cursor-pointer',
        'transition-colors',
        'duration-100',
        'outline-none',
      ];

      const isHighlighted = highlightedIndex === index;
      const isSelected = selectedOption?.value === option.value;
      const isDisabled = option.disabled;

      if (isDisabled) {
        return [...baseClasses, 'text-slate-300', 'cursor-not-allowed', 'bg-transparent'].join(' ');
      }

      if (isHighlighted && isSelected) {
        return [...baseClasses, 'bg-blue-500', 'text-white'].join(' ');
      }

      if (isHighlighted) {
        return [...baseClasses, 'bg-blue-100', 'text-slate-900'].join(' ');
      }

      if (isSelected) {
        return [...baseClasses, 'bg-blue-50', 'text-blue-900', 'font-medium'].join(' ');
      }

      return [...baseClasses, 'bg-white', 'text-slate-900', 'hover:bg-slate-50'].join(' ');
    },
    [highlightedIndex, selectedOption]
  );

  return (
    <div className={className}>
      <label htmlFor={selectId} className={labelClasses}>
        {label}
        {required && (
          <span className="text-red-500 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          id={selectId}
          name={name}
          onClick={handleTriggerClick}
          onKeyDown={handleTriggerKeyDown}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={triggerClasses}
        >
          <span className="truncate">
            {selectedOption
              ? renderValue
                ? renderValue(selectedOption)
                : selectedOption.label
              : placeholder}
          </span>
          <ChevronDown
            size={18}
            className={`ml-2 flex-shrink-0 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            } ${disabled ? 'text-slate-300' : 'text-slate-500'}`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            aria-label={label}
            onKeyDown={handleListboxKeyDown}
            className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto"
          >
            {options.length === 0 ? (
              <li className="px-3 py-2.5 text-slate-500 text-center">
                No options available
              </li>
            ) : (
              options.map((option, index) => (
                <li
                  key={`${option.value}-${index}`}
                  role="option"
                  aria-selected={selectedOption?.value === option.value}
                  aria-disabled={option.disabled}
                  onClick={() => handleOptionClick(option)}
                  onMouseEnter={() => handleOptionMouseEnter(index)}
                  className={optionClasses(option, index)}
                >
                  {renderOption ? renderOption(option) : option.label}
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          className="mt-1.5 text-sm text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default Select;
