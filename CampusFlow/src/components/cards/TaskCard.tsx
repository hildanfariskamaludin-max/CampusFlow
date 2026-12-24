/**
 * ==============================================================================
 * FUNGSI FILE: TaskCard.tsx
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

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import shadows from '../../theme/shadows';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import type { Task } from '../../types/models';
import { formatRelativeDate, isToday } from '../../utils/date';

type TaskCardProps = {
  task: Task;
  onPress?: () => void;
  onDelete?: () => void;
};

/**
 * Task summary card used on the Home and History screens.
 * Shows only the required fields: subject, date & time, and a notes preview.
 */
export default function TaskCard({ task, onPress, onDelete }: TaskCardProps) {
  const dueToday = isToday(task.date);
  const isFinished = task.status === 'finished';

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open task ${task.subject}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          onDelete ? styles.cardWithAction : null,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.iconTile}>
          <Ionicons
            name={isFinished ? 'checkmark-done-outline' : 'book-outline'}
            size={20}
            color={colors.secondary}
          />
        </View>

        <View style={styles.body}>
          <Text style={styles.subject} numberOfLines={2}>
            {task.subject}
          </Text>

          <View style={styles.metaRow}>
            <View style={[styles.dateChip, dueToday && styles.dateChipToday]}>
              <Text style={[styles.dateText, dueToday && styles.dateTextToday]}>
                {formatRelativeDate(task.date)}
              </Text>
            </View>

            <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
            <Text style={styles.timeText}>{task.time}</Text>
          </View>

          {task.notes ? (
            <Text style={styles.notes} numberOfLines={2}>
              {task.notes}
            </Text>
          ) : null}
        </View>

        {onDelete ? null : (
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.iconMuted}
            style={styles.chevron}
          />
        )}
      </Pressable>

      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete task ${task.subject}`}
          hitSlop={8}
          onPress={onDelete}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.deletePressed]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  cardWithAction: {
    paddingRight: 64,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.995 }],
  },
  iconTile: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  body: {
    flex: 1,
  },
  subject: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  dateChip: {
    backgroundColor: colors.lightBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginRight: spacing.sm,
  },
  dateChipToday: {
    backgroundColor: colors.primary,
  },
  dateText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  dateTextToday: {
    color: colors.white,
  },
  timeText: {
    marginLeft: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  notes: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.md,
  },
  chevron: {
    marginLeft: spacing.sm,
    marginTop: spacing.md,
  },
  deleteButton: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deletePressed: {
    opacity: 0.7,
  },
});

