// Spacing System - Following the specification exactly

export const spacing = {
  // Base spacing scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px
  xs: '4px',    // 4px
  sm: '8px',    // 8px  
  md: '12px',   // 12px
  lg: '16px',   // 16px - standard component padding
  xl: '24px',   // 24px - card padding
  '2xl': '32px', // 32px - section margins
  '3xl': '48px', // 48px - large sections
  
  // Semantic spacing
  componentPadding: '16px',     // Standard component padding
  cardPadding: '24px',          // Card padding
  sectionMargin: '32px',        // Between major sections
  
  // Layout spacing
  sidebarWidth: '256px',        // Fixed sidebar width
  headerHeight: '64px',         // Header bar height
  
  // Grid spacing
  gridGap: '16px',             // Standard grid gap
  gridGapLarge: '24px',        // Large grid gap
} as const;

// Tailwind spacing classes for consistent usage
export const spacingClasses = {
  // Padding
  p: {
    xs: 'p-1',      // 4px
    sm: 'p-2',      // 8px
    md: 'p-3',      // 12px
    lg: 'p-4',      // 16px
    xl: 'p-6',      // 24px
    '2xl': 'p-8',   // 32px
    '3xl': 'p-12',  // 48px
  },
  
  // Margin
  m: {
    xs: 'm-1',      // 4px
    sm: 'm-2',      // 8px
    md: 'm-3',      // 12px
    lg: 'm-4',      // 16px
    xl: 'm-6',      // 24px
    '2xl': 'm-8',   // 32px
    '3xl': 'm-12',  // 48px
  },
  
  // Gap (for flexbox/grid)
  gap: {
    xs: 'gap-1',    // 4px
    sm: 'gap-2',    // 8px
    md: 'gap-3',    // 12px
    lg: 'gap-4',    // 16px
    xl: 'gap-6',    // 24px
    '2xl': 'gap-8', // 32px
    '3xl': 'gap-12', // 48px
  },
  
  // Space between (for flex children)
  space: {
    xs: 'space-y-1 space-x-1',     // 4px
    sm: 'space-y-2 space-x-2',     // 8px
    md: 'space-y-3 space-x-3',     // 12px
    lg: 'space-y-4 space-x-4',     // 16px
    xl: 'space-y-6 space-x-6',     // 24px
    '2xl': 'space-y-8 space-x-8',  // 32px
    '3xl': 'space-y-12 space-x-12', // 48px
  },
} as const;

// Layout dimensions
export const layout = {
  sidebar: {
    width: '256px',
    widthCollapsed: '64px',
  },
  
  header: {
    height: '64px',
  },
  
  content: {
    maxWidth: '1200px',
    padding: '24px',
  },
  
  card: {
    padding: '24px',
    borderRadius: '8px',
  },
  
  // Responsive breakpoints
  breakpoints: {
    mobile: '320px',   // 320px-767px
    tablet: '768px',   // 768px-1023px  
    desktop: '1024px', // 1024px+
  },
} as const;
