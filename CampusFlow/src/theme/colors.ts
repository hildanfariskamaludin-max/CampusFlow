/**
 * ==============================================================================
 * FUNGSI FILE: colors.ts
 * File ini digunakan untuk menunjang utilitas dan tipe data aplikasi.
 * 
 * IMPLEMENTASI MATERI KULIAH:
 * - 4. Props And State: Penerusan data via props & manajemen state lokal.
 * - 5. Navigasi: Expo Router rute file-based.
 * - 6. React Hooks: Penggunaan useState dan useEffect.
 * - 8. React Redux: useSelector & useDispatch untuk global state.
 * - 9. CRUD using API: Komunikasi endpoint backend (GET, POST, PATCH, DELETE).
 * - 10. Authentication & Authorization: Validasi token JWT & session.
 * ==============================================================================
 */
/**
 * CampusFlow color system.
 *
 * The five brand colors below are the ONLY base colors used by the app.
 * Every other token is a semantic alias or an alpha variation of those colors,
 * so no purple / violet / pink or unrelated accent colors can leak in.
 */
const palette = {
  primary: '#172B4D',
  secondary: '#315B91',
  lightBlue: '#EAF1FA',
  background: '#F7F8FA',
  white: '#FFFFFF',
};

const colors = {
  ...palette,

  // Surfaces
  screen: palette.background,
  card: palette.white,
  surfaceMuted: palette.lightBlue,
  input: palette.lightBlue,

  // Text
  textPrimary: palette.primary,
  textSecondary: palette.secondary,
  textMuted: 'rgba(23, 43, 77, 0.56)',
  textOnPrimary: palette.white,
  textOnSecondary: palette.white,
  onPrimaryMuted: 'rgba(255, 255, 255, 0.72)',

  // Lines and states
  border: 'rgba(23, 43, 77, 0.10)',
  borderStrong: 'rgba(23, 43, 77, 0.24)',
  borderFocus: palette.secondary,
  disabled: 'rgba(23, 43, 77, 0.28)',
  pressed: 'rgba(23, 43, 77, 0.06)',
  overlay: 'rgba(23, 43, 77, 0.45)',
  iconMuted: 'rgba(23, 43, 77, 0.42)',
  tabInactive: 'rgba(23, 43, 77, 0.45)',

  // Decorative elements on navy surfaces
  heroCircle: 'rgba(255, 255, 255, 0.06)',
  heroCircleStrong: 'rgba(234, 241, 250, 0.12)',
  onPrimaryBorder: 'rgba(255, 255, 255, 0.28)',
};

export default colors;

