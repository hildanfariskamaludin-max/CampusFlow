/**
 * ==============================================================================
 * FUNGSI FILE: ReminderPicker.tsx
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
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { REMINDER_OPTIONS } from '../../../constants/reminders';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import type { ReminderOption } from '../../../types/models';

type ReminderPickerProps = {
  value: ReminderOption;
  onChange: (value: ReminderOption) => void;
};

/**
 * Selects when a local notification should fire for a task.
 * Scheduling and permissions live in the notification service.
 */
export default function ReminderPicker({ value, onChange }: ReminderPickerProps) {
  return (
    <View>
      <View style={styles.labelRow}>
        <Ionicons name="notifications-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.label}>Reminder</Text>
      </View>

      <View style={styles.options}>
        {REMINDER_OPTIONS.map((option) => {
          const selected = value === option.value;

          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityLabel={`Reminder: ${option.label}`}
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.chip,
                selected && styles.chipSelected,
                pressed && !selected && styles.chipPressed,
              ]}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.hint}>
        Local reminders are scheduled on your device; reminders in the past are skipped.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    marginLeft: spacing.xs + 2,
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.lightBlue,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: {
    borderColor: colors.borderStrong,
  },
  chipLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  chipLabelSelected: {
    color: colors.textOnPrimary,
  },
  hint: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
  },
});

