import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ROUTES from '../src/constants/routes';
import useTaskPersistence from '../src/hooks/useTaskPersistence';
import {
  configureNotifications,
  listenForNotificationResponse,
  takeInitialNotificationPath,
} from '../src/services/notificationService';
import store from '../src/store';
import { useAppSelector } from '../src/store/hooks';
import { selectIsAuthenticated } from '../src/store/slices/authSlice';
import colors from '../src/theme/colors';

/**
 * Keeps the URL in sync with the local demo session: unauthenticated users are
 * sent to /login, authenticated users are pushed out of the auth group.
 */
function useAuthRedirect() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace(ROUTES.LOGIN);
    } else if (isAuthenticated && inAuthGroup) {
      router.replace(ROUTES.HOME);
    }
  }, [isAuthenticated, segments, router]);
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

function RootNavigation() {
  useTaskPersistence();
  useAuthRedirect();
  useNotificationObserver();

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
