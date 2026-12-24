/**
 * ==============================================================================
 * FUNGSI FILE: DateTimeField.web.tsx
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
import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import { toISODate, toTimeString } from '../../utils/date';

type DateTimeFieldProps = {
  label?: string;
  value: Date;
  mode?: 'date' | 'time';
  onChange: (value: Date) => void;
};

/**
 * Web preview version of DateTimeField.
 *
 * @react-native-community/datetimepicker has no web implementation, so the
 * browser build uses the native HTML date/time input instead. The native
 * (Expo Go) version keeps using the platform picker.
 */
export default function DateTimeField({
  label,
  value,
  mode = 'date',
  onChange,
}: DateTimeFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const iconName = mode === 'date' ? 'calendar-outline' : 'time-outline';
  const inputValue = mode === 'date' ? toISODate(value) : toTimeString(value);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    if (!rawValue) return;

    const nextDate = new Date(value.getTime());

    if (mode === 'date') {
      const [year, month, day] = rawValue.split('-').map(Number);
      if (!year || !month || !day) return;
      nextDate.setFullYear(year, month - 1, day);
    } else {
      const [hours, minutes] = rawValue.split(':').map(Number);
      if (Number.isNaN(hours) || Number.isNaN(minutes)) return;
      nextDate.setHours(hours, minutes, 0, 0);
    }

    onChange(nextDate);
  };

  return (
    <View style={styles.wrapper}>
      {label ? (
        <View style={styles.labelRow}>
          <Ionicons name={iconName} size={13} color={colors.textSecondary} style={styles.labelIcon} />
          <Text style={styles.label}>{label}</Text>
        </View>
      ) : null}

      <View style={[styles.field, isFocused && styles.fieldFocused]}>
        <input
          type={mode === 'date' ? 'date' : 'time'}
          value={inputValue}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          aria-label={label || (mode === 'date' ? 'Date' : 'Time')}
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            width: '100%',
            height: '100%',
            minWidth: 0,
            padding: 0,
            margin: 0,
            fontFamily: 'inherit',
            fontSize: typography.sizes.sm + 1,
            fontWeight: typography.weights.medium,
            color: colors.textPrimary,
            boxSizing: 'border-box',
            colorScheme: 'light',
            cursor: 'pointer',
          }}
        />
      </View>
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
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.input,
    borderWidth: 1.5,
    borderColor: 'transparent',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  fieldFocused: {
    borderColor: colors.borderFocus,
    backgroundColor: colors.white,
  },
});

