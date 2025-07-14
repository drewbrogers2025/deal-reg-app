// Design System Colors - Following the specification exactly

export const colors = {
  // Primary Colors
  primary: {
    50: '#eff6ff',
    100: '#dbeafe', 
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb', // Primary color
    700: '#1d4ed8', // Primary hover
    800: '#1e40af',
    900: '#1e3a8a',
  },

  // Secondary (Slate)
  secondary: {
    50: '#f8fafc',  // Background
    100: '#f1f5f9', // Surface hover
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b', // Secondary color
    600: '#475569', // Text secondary
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a', // Text primary
  },

  // Semantic Colors
  success: {
    50: '#ecfdf5',
    100: '#d1fae5',
    200: '#a7f3d0',
    300: '#6ee7b7',
    400: '#34d399',
    500: '#10b981',
    600: '#059669', // Success color
    700: '#047857',
    800: '#065f46',
    900: '#064e3b',
  },

  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706', // Warning color
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },

  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626', // Error color
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },

  // Neutral grays
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },

  // Special colors
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

// Semantic color mappings for easy use
export const semanticColors = {
  // Backgrounds
  background: colors.secondary[50],
  surface: colors.white,
  surfaceHover: colors.secondary[100],

  // Text
  textPrimary: colors.secondary[900],
  textSecondary: colors.secondary[600],
  textMuted: colors.secondary[500],

  // Borders
  border: colors.secondary[200],
  borderHover: colors.secondary[300],

  // States
  primary: colors.primary[600],
  primaryHover: colors.primary[700],
  secondary: colors.secondary[500],
  success: colors.success[600],
  warning: colors.warning[600],
  error: colors.error[600],
} as const;

// CSS custom properties for use in Tailwind
export const cssVariables = {
  '--color-primary': colors.primary[600],
  '--color-primary-hover': colors.primary[700],
  '--color-secondary': colors.secondary[500],
  '--color-success': colors.success[600],
  '--color-warning': colors.warning[600],
  '--color-error': colors.error[600],
  '--color-background': colors.secondary[50],
  '--color-surface': colors.white,
  '--color-text-primary': colors.secondary[900],
  '--color-text-secondary': colors.secondary[600],
} as const;
