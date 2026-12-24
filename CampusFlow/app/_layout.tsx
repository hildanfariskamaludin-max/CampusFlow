/**
 * ==============================================================================
 * FUNGSI FILE: _layout.tsx
 * File ini digunakan untuk mengatur sistem Navigasi berbasis file menggunakan Expo Router.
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
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ROUTES from '../src/constants/routes';
import useProfileSync from '../src/hooks/useProfileSync';
import useTaskSync from '../src/hooks/useTaskSync';
import {
  configureNotifications,
  listenForNotificationResponse,
  takeInitialNotificationPath,
} from '../src/services/notificationService';
import store from '../src/store';
import { useAppDispatch, useAppSelector } from '../src/store/hooks';
import {
  refreshSession,
  restoreSession,
  selectAuthStatus,
  selectIsAuthenticated,
} from '../src/store/slices/authSlice';
import colors from '../src/theme/colors';
import spacing from '../src/theme/spacing';
import typography from '../src/theme/typography';

/**
 * Keeps the URL in sync with the restored session: unauthenticated users are
 * sent to /login, authenticated users are pushed out of the auth group.
 */
function useAuthRedirect() {
  const status = useAppSelector(selectAuthStatus);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (status === 'restoring') return;

    const isAuthenticated = status === 'authenticated';
    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace(ROUTES.LOGIN);
    } else if (isAuthenticated && inAuthGroup) {
      router.replace(ROUTES.HOME);
    }
  }, [status, segments, router]);
}

function useNotificationObserver() {
  const router = useRouter();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  useEffect(() => {
    void configureNotifications();

    if (!isAuthenticated) return;

    const initialPath = takeInitialNotificationPath();
    if (initialPath) {
      router.push(initialPath);
    }

    return listenForNotificationResponse((path) => {
      router.push(path);
    });
  }, [isAuthenticated, router]);
}

function BootScreen() {
  return (
    <View style={styles.boot} accessibilityLabel="Restoring your session">
      <View style={styles.bootMark}>
        <Text style={styles.bootMarkText}>CF</Text>
      </View>
      <Text style={styles.bootTitle}>CampusFlow</Text>
      <ActivityIndicator color={colors.secondary} style={styles.bootSpinner} />
      <Text style={styles.bootHint}>Restoring your session...</Text>
    </View>
  );
}

function RootNavigation() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);

  useTaskSync();
  useProfileSync();
  useAuthRedirect();
  useNotificationObserver();

  useEffect(() => {
    let active = true;

    dispatch(restoreSession())
      .unwrap()
      .then((session) => {
        if (active && session) {
          dispatch(refreshSession())
            .unwrap()
            .catch(() => {
              // Network failures keep the cached session; a 401 is handled by the API interceptor.
            });
        }
      })
      .catch(() => {
        // Reading storage failed; restoreSession already falls back to signed out.
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  if (status === 'restoring') {
    return <BootScreen />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.screen },
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <StatusBar style="dark" />
        <RootNavigation />
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.screen,
    padding: spacing.xl,
  },
  bootMark: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bootMarkText: {
    color: colors.white,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.5,
  },
  bootTitle: {
    marginTop: spacing.md,
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  bootSpinner: {
    marginTop: spacing.lg,
  },
  bootHint: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
  },
});

