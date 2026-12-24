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
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import type { IoniconName } from '../../src/types/icons';

const TAB_ICONS: Record<string, { focused: IoniconName; unfocused: IoniconName }> = {
  index: { focused: 'home', unfocused: 'home-outline' },
  add: { focused: 'add-circle', unfocused: 'add-circle-outline' },
  history: { focused: 'time', unfocused: 'time-outline' },
};

/** Authenticated flow: bottom tabs for Home, Create Task, and History. */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 4),
        },
        tabBarLabelStyle: {
          fontSize: typography.sizes.xs - 1,
          fontWeight: typography.weights.semibold,
          marginTop: 2,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icon = TAB_ICONS[route.name] ?? TAB_ICONS.index;

          return (
            <Ionicons
              name={focused ? icon.focused : icon.unfocused}
              size={focused ? size + 1 : size}
              color={focused ? colors.primary : colors.tabInactive}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="add" options={{ title: 'Create' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
    </Tabs>
  );
}

