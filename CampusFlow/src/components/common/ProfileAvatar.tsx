import { Image, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import colors from '../../theme/colors';
import shadows from '../../theme/shadows';
import typography from '../../theme/typography';
import { getInitials } from '../../utils/formatters';

type ProfileAvatarProps = {
  name: string;
  size?: number;
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
};

/**
 * Profile picture with an initial-based fallback.
 * The local image URI is stored in Redux until the profile API is connected.
 */
export default function ProfileAvatar({ name, size = 88, uri, style }: ProfileAvatarProps) {
  const initials = getInitials(name);
  const innerSize = size - 6;

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          accessibilityLabel={`${name} profile photo`}
          style={{ width: innerSize, height: innerSize, borderRadius: innerSize / 2 }}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.lightBlue,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  initials: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.5,
  },
});
