/**
 * Typography scale for CampusFlow.
 * The app uses the platform system font; no custom font files are required
 * for Expo Go compatibility.
 */
const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    xxxl: 32,
  },
  lineHeights: {
    xs: 16,
    sm: 18,
    md: 21,
    lg: 24,
    xl: 27,
    xxl: 33,
    xxxl: 40,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  letterSpacing: {
    tight: -0.4,
    normal: 0,
    wide: 0.6,
  },
} as const;

export default typography;
