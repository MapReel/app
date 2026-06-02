import { TextStyle } from 'react-native';

/**
 * Typography tokens extracted from Figma.
 * Font family: Monoplex KR
 * All styles use -0.08em (≈ -8%) letter spacing.
 *
 * In React Native, each font weight requires its own fontFamily name.
 * Do NOT use fontWeight with custom fonts — use the weight-specific family instead.
 */

const LETTER_SPACING_RATIO = -0.08;

function ls(fontSize: number): number {
  return fontSize * LETTER_SPACING_RATIO;
}

/** Weight-specific font family names matching the loaded .ttf files */
export const fontFamily = {
  thin: 'MonoplexKR-Thin',
  extraLight: 'MonoplexKR-ExtraLight',
  light: 'MonoplexKR-Light',
  regular: 'MonoplexKR-Regular',
  text: 'MonoplexKR-Text',
  medium: 'MonoplexKR-Medium',
  semiBold: 'MonoplexKR-SemiBold',
  bold: 'MonoplexKR-Bold',
} as const;

export const typography = {
  headingLarge: {
    fontFamily: fontFamily.regular,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: ls(24),
  } as TextStyle,

  headingMedium: {
    fontFamily: fontFamily.regular,
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: ls(20),
  } as TextStyle,

  headingMediumBold: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: ls(20),
  } as TextStyle,

  headingSmall: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: ls(18),
  } as TextStyle,

  bodyLarge: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: ls(16),
  } as TextStyle,

  bodyLargeBold: {
    fontFamily: fontFamily.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: ls(16),
  } as TextStyle,

  bodyMedium: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: ls(14),
  } as TextStyle,

  bodyMediumBold: {
    fontFamily: fontFamily.semiBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: ls(14),
  } as TextStyle,

  bodySmall: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: ls(12),
  } as TextStyle,

  bodySmallBold: {
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: ls(12),
  } as TextStyle,
} as const;
