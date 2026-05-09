// Design System TrafiSen - Couleurs, typographie, styles globaux

export const colors = {
  // Palette principale
  primary: '#1A6B3A',        // Vert Sénégal
  primaryDark: '#145529',
  primaryLight: '#2D9B54',

  // Accent
  accent: '#C49A1A',         // Or
  accentDark: '#A07F15',
  accentLight: '#E5B82A',

  // Neutral
  white: '#FFFFFF',
  black: '#1A1A1A',
  gray100: '#F5F5F5',
  gray200: '#E5E5E5',
  gray300: '#D4D4D4',
  gray400: '#A3A3A3',
  gray500: '#737373',
  gray600: '#525252',
  gray700: '#404040',
  gray800: '#262626',
  gray900: '#171717',

  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Traffic indicators
  trafficLow: '#22C55E',
  trafficMedium: '#F59E0B',
  trafficHigh: '#EF4444',
  trafficCritical: '#DC2626',

  // Badge levels
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
};

export const typography = {
  fontFamily: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    mono: 'IBM Plex Mono, monospace',
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
};

export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
};

export const borderRadius = {
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
  '2xl': '1.5rem',
  full: '9999px',
};

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
};

export const breakpoints = {
  mobile: '375px',
  tablet: '768px',
  desktop: '1024px',
  wide: '1440px',
};

// Badge colors for leaderboard
export const badgeColors = {
  bronze: {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    border: 'border-amber-300',
  },
  silver: {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300',
  },
  gold: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
    border: 'border-yellow-400',
  },
  platinum: {
    bg: 'bg-gradient-to-r from-purple-100 to-pink-100',
    text: 'text-purple-700',
    border: 'border-purple-300',
  },
};

// Traffic severity colors
export const trafficColors = {
  fluide: '#22C55E',
  dense: '#F59E0B',
  bloque: '#EF4444',
  critique: '#DC2626',
};

// Map markers
export const markerColors = {
  accident: '#EF4444',
  travaux: '#F59E0B',
  incident: '#3B82F6',
  camera: '#8B5CF6',
  danger: '#DC2626',
};