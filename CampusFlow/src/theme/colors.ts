

const palette = {
  primary: '#172B4D',
  secondary: '#315B91',
  lightBlue: '#EAF1FA',
  background: '#F7F8FA',
  white: '#FFFFFF',
};

const colors = {
  ...palette,


  screen: palette.background,
  card: palette.white,
  surfaceMuted: palette.lightBlue,
  input: palette.lightBlue,


  textPrimary: palette.primary,
  textSecondary: palette.secondary,
  textMuted: 'rgba(23, 43, 77, 0.56)',
  textOnPrimary: palette.white,
  textOnSecondary: palette.white,
  onPrimaryMuted: 'rgba(255, 255, 255, 0.72)',


  border: 'rgba(23, 43, 77, 0.10)',
  borderStrong: 'rgba(23, 43, 77, 0.24)',
  borderFocus: palette.secondary,
  disabled: 'rgba(23, 43, 77, 0.28)',
  pressed: 'rgba(23, 43, 77, 0.06)',
  overlay: 'rgba(23, 43, 77, 0.45)',
  iconMuted: 'rgba(23, 43, 77, 0.42)',
  tabInactive: 'rgba(23, 43, 77, 0.45)',


  heroCircle: 'rgba(255, 255, 255, 0.06)',
  heroCircleStrong: 'rgba(234, 241, 250, 0.12)',
  onPrimaryBorder: 'rgba(255, 255, 255, 0.28)',
};

export default colors;

