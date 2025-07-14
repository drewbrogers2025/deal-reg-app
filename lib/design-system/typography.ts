// Typography System - Following the specification exactly

export const typography = {
  // Font families
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'monospace'],
  },

  // Font sizes (following specification)
  fontSize: {
    // Headings
    h1: '36px',      // Heading 1: 36px, font-bold
    h2: '30px',      // Heading 2: 30px, font-semibold  
    h3: '24px',      // Heading 3: 24px, font-semibold
    h4: '20px',      // Heading 4: 20px, font-medium

    // Body text
    bodyLarge: '18px', // Body Large: 18px, font-normal
    body: '16px',      // Body: 16px, font-normal
    small: '14px',     // Small: 14px, font-normal
    caption: '12px',   // Caption: 12px, font-medium
  },

  // Font weights
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  // Line heights
  lineHeight: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.75',
  },

  // Letter spacing
  letterSpacing: {
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
  },
} as const;

// Typography classes for consistent usage
export const typographyClasses = {
  h1: 'text-[36px] font-bold leading-tight tracking-tight',
  h2: 'text-[30px] font-semibold leading-tight tracking-tight', 
  h3: 'text-[24px] font-semibold leading-normal',
  h4: 'text-[20px] font-medium leading-normal',
  bodyLarge: 'text-[18px] font-normal leading-relaxed',
  body: 'text-[16px] font-normal leading-normal',
  small: 'text-[14px] font-normal leading-normal',
  caption: 'text-[12px] font-medium leading-normal tracking-wide',
} as const;

// Semantic text styles
export const textStyles = {
  // Page titles
  pageTitle: `${typographyClasses.h1} text-slate-900`,
  sectionTitle: `${typographyClasses.h2} text-slate-900`,
  cardTitle: `${typographyClasses.h3} text-slate-900`,
  
  // Body text
  bodyText: `${typographyClasses.body} text-slate-600`,
  bodyTextLarge: `${typographyClasses.bodyLarge} text-slate-600`,
  
  // UI text
  label: `${typographyClasses.small} font-medium text-slate-700`,
  caption: `${typographyClasses.caption} text-slate-500`,
  
  // Interactive text
  link: `${typographyClasses.body} text-blue-600 hover:text-blue-700 underline`,
  button: `${typographyClasses.body} font-medium`,
  
  // Status text
  success: `${typographyClasses.small} font-medium text-emerald-600`,
  warning: `${typographyClasses.small} font-medium text-amber-600`,
  error: `${typographyClasses.small} font-medium text-red-600`,
} as const;
