/**
 * ==============================================================================
 * FUNGSI FILE: ProfileScreen.tsx
 * File ini digunakan untuk menangani layar fitur utama aplikasi (Home, Auth, Profile, Task).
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
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SecondaryButton from '../../../components/buttons/SecondaryButton';
import MenuRow from '../../../components/cards/MenuRow';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import ProfileAvatar from '../../../components/common/ProfileAvatar';
import ROUTES from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { logout } from '../../../store/slices/authSlice';
import { selectProfile } from '../../../store/slices/profileSlice';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';

export default function ProfileScreen() {
  useStatusBar('light');

  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const [isLogoutVisible, setIsLogoutVisible] = useState(false);

  const handleLogout = () => {
    setIsLogoutVisible(false);
    void dispatch(logout());
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(ROUTES.HOME);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={[styles.decorCircle, styles.decorCircleLarge]} />
        <View style={[styles.decorCircle, styles.decorCircleSmall]} />

        <SafeAreaView edges={['top']}>
          <View style={styles.heroTopRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              onPress={handleBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            >
              <Ionicons name="chevron-back" size={22} color={colors.white} />
            </Pressable>

            <Text style={styles.heroTitle}>My Profile</Text>
          </View>

          <View style={styles.avatarWrapper}>
            <ProfileAvatar name={profile.fullName} uri={profile.avatarUri} size={92} />
            <View style={styles.avatarBadge}>
              <Ionicons name="school" size={13} color={colors.secondary} />
            </View>
          </View>

          <Text style={styles.name} numberOfLines={1}>
            {profile.fullName}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {profile.email}
          </Text>

          {profile.studentId ? (
            <View style={styles.nimChip}>
              <Ionicons name="id-card-outline" size={13} color={colors.white} />
              <Text style={styles.nimText}>NIM {profile.studentId}</Text>
            </View>
          ) : null}
        </SafeAreaView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <View style={styles.menuCard}>
            <MenuRow
              icon="person-outline"
              title="Edit Profile"
              subtitle="Update your name, email, and NIM"
              onPress={() => router.push(ROUTES.EDIT_PROFILE)}
            />
            <MenuRow
              icon="lock-closed-outline"
              title="Change Password"
              subtitle="Update your account password"
              onPress={() => router.push(ROUTES.CHANGE_PASSWORD)}
              isLast
            />
          </View>

          <SecondaryButton
            title="Logout"
            icon="log-out-outline"
            onPress={() => setIsLogoutVisible(true)}
            style={styles.logoutButton}
          />

          <Text style={styles.accountNote}>
            Your profile is linked to your CampusFlow account. Your photo is saved on this device.
          </Text>
          <Text style={styles.version}>CampusFlow v1.0.0</Text>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={isLogoutVisible}
        icon="log-out-outline"
        title="Log out?"
        message="You will return to the Login screen. You can sign in again anytime."
        confirmLabel="Logout"
        cancelLabel="Stay"
        onConfirm={handleLogout}
        onCancel={() => setIsLogoutVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  hero: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
    paddingBottom: spacing.xxl,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: colors.heroCircle,
  },
  decorCircleLarge: {
    width: 190,
    height: 190,
    top: -80,
    right: -60,
  },
  decorCircleSmall: {
    width: 110,
    height: 110,
    top: 60,
    left: -50,
    backgroundColor: colors.heroCircleStrong,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.onPrimaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.8,
  },
  heroTitle: {
    color: colors.white,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  avatarWrapper: {
    alignSelf: 'center',
    marginTop: spacing.lg,
  },
  avatarBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  name: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.screen,
    color: colors.white,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    letterSpacing: typography.letterSpacing.tight,
  },
  email: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.screen,
    color: colors.onPrimaryMuted,
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  nimChip: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.onPrimaryBorder,
  },
  nimText: {
    marginLeft: spacing.xs + 2,
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    letterSpacing: 0.3,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.screen,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
    width: '100%',
  },
  inner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.card,
  },
  logoutButton: {
    marginTop: spacing.xl,
  },
  accountNote: {
    marginTop: spacing.xl,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  version: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: typography.sizes.xs - 1,
    textAlign: 'center',
  },
});

