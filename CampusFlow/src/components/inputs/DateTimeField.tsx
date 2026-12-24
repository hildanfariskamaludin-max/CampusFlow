/**
 * ==============================================================================
 * FUNGSI FILE: DateTimeField.tsx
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
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import { formatTaskDate, toISODate, toTimeString } from '../../utils/date';

type DateTimeFieldProps = {
  label?: string;
  value: Date;
  mode?: 'date' | 'time';
  onChange: (value: Date) => void;
};

/**
 * Pressable date / time field with a native picker.
 * Android uses the system dialog, iOS uses a bottom sheet with a spinner,
 * so both platforms stay inside the blue-white design.
 */
export default function DateTimeField({
  label,
  value,
  mode = 'date',
  onChange,
}: DateTimeFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  const displayedValue = mode === 'date' ? formatTaskDate(toISODate(value)) : toTimeString(value);
  const iconName = mode === 'date' ? 'calendar-outline' : 'time-outline';

  const openPicker = () => {
    Keyboard.dismiss();
    setDraft(value);
    setIsOpen(true);
  };

  const closePicker = () => setIsOpen(false);

  const confirmPicker = () => {
    onChange(draft);
    closePicker();
  };

  const handleAndroidChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setIsOpen(false);

    if (event.type === 'set' && selectedDate) {
      onChange(selectedDate);
    }
  };

  return (
    <View style={styles.wrapper}>
      {label ? (
        <View style={styles.labelRow}>
          <Ionicons name={iconName} size={13} color={colors.textSecondary} style={styles.labelIcon} />
          <Text style={styles.label}>{label}</Text>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label || mode}: ${displayedValue}`}
        onPress={openPicker}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <Text style={styles.value} numberOfLines={1}>
          {displayedValue}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.iconMuted} />
      </Pressable>

      {isOpen && Platform.OS === 'android' ? (
        <DateTimePicker
          value={value}
          mode={mode}
          display="default"
          is24Hour
          onChange={handleAndroidChange}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <Modal visible={isOpen} transparent animationType="fade" onRequestClose={closePicker}>
          <Pressable style={styles.backdrop} onPress={closePicker}>
            <Pressable style={styles.sheet} onPress={() => {}}>
              <View style={styles.sheetHeader}>
                <Pressable accessibilityRole="button" hitSlop={10} onPress={closePicker}>
                  <Text style={styles.sheetCancel}>Cancel</Text>
                </Pressable>
                <Text style={styles.sheetTitle}>
                  {mode === 'date' ? 'Select date' : 'Select time'}
                </Text>
                <Pressable accessibilityRole="button" hitSlop={10} onPress={confirmPicker}>
                  <Text style={styles.sheetDone}>Done</Text>
                </Pressable>
              </View>

              <DateTimePicker
                value={draft}
                mode={mode}
                display="spinner"
                themeVariant="light"
                accentColor={colors.secondary}
                onChange={(event, selectedDate) => {
                  if (selectedDate) setDraft(selectedDate);
                }}
                style={styles.picker}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  labelIcon: {
    marginRight: spacing.xs + 2,
  },
  label: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  field: {
    minHeight: 54,
    borderRadius: radius.md,
    backgroundColor: colors.input,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  value: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.sm + 1,
    fontWeight: typography.weights.medium,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingBottom: spacing.xl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  sheetCancel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  sheetDone: {
    color: colors.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  picker: {
    alignSelf: 'stretch',
  },
});

