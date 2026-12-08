import { StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import colors from '../../theme/colors';
import shadows from '../../theme/shadows';
import typography from '../../theme/typography';
import { getInitials } from '../../utils/formatters';

type ProfileAvatarProps = {
  name: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Initial-based avatar placeholder. Keeps the app asset-free while the
 * profile picture upload is not implemented yet.
 */
export default function ProfileAvatar({ name, size = 88, style }: ProfileAvatarProps) {
  const initials = getInitials(name);

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials}</Text>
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
