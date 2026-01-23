import React from 'react';
import { Button } from '@/components/ui/button';

interface OptionButtonGroupOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

interface OptionButtonGroupProps<T extends string> {
  /** Array of options to display */
  options: OptionButtonGroupOption<T>[];
  /** Currently selected value */
  value: T;
  /** Callback when selection changes */
  onChange: (value: T) => void;
  /** Number of columns (default: 2) */
  columns?: 2 | 3 | 4;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Test ID prefix for options */
  testIdPrefix?: string;
}

/**
 * Reusable option button group for selecting from multiple choices.
 * Supports icons, descriptions, and different sizes.
 */
export function OptionButtonGroup<T extends string>({
  options,
  value,
  onChange,
  columns = 2,
  size = 'md',
  testIdPrefix,
}: OptionButtonGroupProps<T>) {
  const gridClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  }[columns];

  const sizeClasses = {
    sm: 'h-auto py-1.5 text-xs',
    md: 'h-auto py-3 text-sm',
    lg: 'h-auto py-4 text-base',
  }[size];

  return (
    <div className={`grid ${gridClass} gap-2`}>
      {options.map((option) => (
        <Button
          key={option.value}
          variant={value === option.value ? 'default' : 'outline'}
          onClick={() => onChange(option.value)}
          className={`${sizeClasses} flex flex-col gap-1.5 rounded-lg transition-all ${
            value === option.value
              ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
              : 'border-border bg-card hover:bg-muted text-foreground'
          }`}
          data-testid={testIdPrefix ? `${testIdPrefix}-${option.value}` : undefined}
        >
          {option.icon && <span className="text-lg">{option.icon}</span>}
          <span className="font-medium">{option.label}</span>
          {option.description && (
            <span className={`text-xs ${value === option.value ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
              {option.description}
            </span>
          )}
        </Button>
      ))}
    </div>
  );
}

OptionButtonGroup.displayName = 'OptionButtonGroup';
