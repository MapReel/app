/**
 * Design tokens extracted from Figma variables.
 * Color palette: Gray/green + Green scales.
 */

export const colors = {
  // Gray/green scale
  grayGreen: {
    50: '#F1F2F2',
    100: '#D4D7D5',
    200: '#C0C3C1',
    300: '#A3A8A5',
    400: '#919794',
    500: '#757D79',
    600: '#6A726E',
    700: '#535956',
    800: '#404543',
    900: '#313533',
  },

  // Green scale
  green: {
    50: '#E8F3EB',
    200: '#96C6A2',
    400: '#489D5D',
    500: '#1A8434',
    600: '#18782F',
    800: '#0E491D',
    900: '#0B3716',
  },

  // Semantic aliases
  white: '#FFFFFF',
  black: '#000000',

  // Backgrounds
  background: '#FFFFFF',
  surface: '#F1F2F2',
  surfaceElevated: '#FFFFFF',

  // Text
  textPrimary: '#404543',
  textSecondary: '#535956',
  textTertiary: '#757D79',
  textDisabled: '#A3A8A5',
  textInverse: '#FFFFFF',

  // Brand
  primary: '#1A8434',
  primaryLight: '#E8F3EB',
  primaryDark: '#0B3716',

  // Borders
  border: '#D4D7D5',
  borderLight: '#F1F2F2',

  // States
  error: '#DC2626',
  errorLight: '#FEE2E2',
} as const;
