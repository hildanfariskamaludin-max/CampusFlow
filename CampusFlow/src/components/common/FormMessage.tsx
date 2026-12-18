import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import type { IoniconName } from '../../types/icons';

type FormMessageProps = {
  message: string;
  tone?: 'error' | 'info' | 'success';
  style?: StyleProp<ViewStyle>;
};

const ICONS: Record<NonNullable<FormMessageProps['tone']>, IoniconName> = {
  error: 'alert-circle-outline',
  info: 'information-circle-outline',
  success: 'checkmark-circle-outline',
};

/** Inline feedback banner used for API errors and form notices. */
export default function FormMessage({ message, tone = 'error', style }: FormMessageProps) {
  return (
    <View accessibilityRole="alert" style={[styles.container, style]}>
      <Ionicons name={ICONS[tone]} size={18} color={colors.secondary} style={styles.icon} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.lightBlue,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  icon: {
    marginRight: spacing.sm,
    marginTop: 1,
  },
  text: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
    fontWeight: typography.weights.medium,
  },
});
