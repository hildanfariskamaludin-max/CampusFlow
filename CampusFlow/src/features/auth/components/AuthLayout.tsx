/**
 * ==============================================================================
 * FUNGSI FILE: AuthLayout.tsx
 * File ini digunakan untuk menyediakan komponen UI modular (Props and State).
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
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import useStatusBar from '../../../hooks/useStatusBar';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';

type AuthLayoutProps = {
  children: ReactNode;
  tagline?: string;
};

/**
 * Shared shell for Login and Register: navy hero with the CampusFlow brand
 * and a white rounded sheet that holds the form.
 */
export default function AuthLayout({
  children,
  tagline = 'Your campus tasks, one calm place.',
}: AuthLayoutProps) {
  useStatusBar('light');
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.hero}>
          <View style={[styles.decorCircle, styles.decorCircleLarge]} />
          <View style={[styles.decorCircle, styles.decorCircleSmall]} />

          <SafeAreaView edges={['top']}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Ionicons name="school" size={22} color={colors.secondary} />
              </View>
              <Text style={styles.brand}>CampusFlow</Text>
            </View>

            <Text style={styles.tagline}>{tagline}</Text>
          </SafeAreaView>
        </View>

        <View style={styles.sheet}>
          <View style={styles.sheetInner}>{children}</View>
        </View>
      </ScrollView>

      {/* Keeps the status bar readable while long forms scroll under it. */}
      <View style={[styles.statusBarBackdrop, { height: insets.top }]} pointerEvents="none" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
  },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl + spacing.md,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: colors.heroCircle,
  },
  decorCircleLarge: {
    width: 220,
    height: 220,
    top: -90,
    right: -70,
  },
  decorCircleSmall: {
    width: 120,
    height: 120,
    top: 40,
    right: 70,
    backgroundColor: colors.heroCircleStrong,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  brand: {
    color: colors.white,
    fontSize: typography.sizes.xxl - 2,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  tagline: {
    marginTop: spacing.lg,
    color: colors.onPrimaryMuted,
    fontSize: typography.sizes.md,
    lineHeight: typography.lineHeights.md,
    maxWidth: 280,
  },
  sheet: {
    flexGrow: 1,
    marginTop: -radius.xxl,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  sheetInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  statusBarBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.primary,
  },
});

