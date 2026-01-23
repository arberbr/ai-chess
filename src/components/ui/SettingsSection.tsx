import React from 'react';

interface SettingsSectionProps {
  /** Section label (uppercase) */
  label: string;
  /** Optional description text below the content */
  description?: string;
  /** Content to render */
  children: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Consistent wrapper for settings sections with label and optional description.
 * Used throughout GameSetup for uniform styling.
 */
export const SettingsSection: React.FC<SettingsSectionProps> = ({
  label,
  description,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </label>
      {children}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
};

SettingsSection.displayName = 'SettingsSection';
