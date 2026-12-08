import { Stack } from 'expo-router';

import colors from '../../src/theme/colors';

/** Unauthenticated flow: Login <-> Register. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.primary },
      }}
    />
  );
}
