/**
 * ==============================================================================
 * FUNGSI FILE: SecondaryButton.tsx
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
import { Pressable, StyleSheet, Text } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import type { IoniconName } from '../../types/icons';

type SecondaryButtonProps = {
  title: string;
  onPress?: () => void;
  icon?: IoniconName;
  variant?: 'outline' | 'soft';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Secondary action button.
 * `outline` (default): white surface with a navy border.
 * `soft`: light blue surface without a border.
 */
export default function SecondaryButton({
  title,
  onPress,
  icon,
  variant = 'outline',
  disabled = false,
  style,
}: SecondaryButtonProps) {
  const isSoft = variant === 'soft';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isSoft ? styles.soft : styles.outline,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={18}
          color={disabled ? colors.disabled : colors.primary}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.label, disabled && styles.disabledLabel]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
  },
  outline: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  soft: {
    backgroundColor: colors.lightBlue,
  },
  icon: {
    marginRight: spacing.sm,
  },
  label: {
    color: colors.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    borderColor: colors.disabled,
  },
  disabledLabel: {
    color: colors.disabled,
  },
});

