/**
 * ==============================================================================
 * FUNGSI FILE: HomeScreen.tsx
 * File ini digunakan untuk menangani layar fitur utama aplikasi (Home, Auth, Profile, Task).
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
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TaskCard from '../../../components/cards/TaskCard';
import EmptyState from '../../../components/common/EmptyState';
import FormMessage from '../../../components/common/FormMessage';
import LoadingState from '../../../components/common/LoadingState';
import ProfileAvatar from '../../../components/common/ProfileAvatar';
import SectionTitle from '../../../components/common/SectionTitle';
import ROUTES, { taskDetailPath } from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectProfile } from '../../../store/slices/profileSlice';
import {
  fetchTasks,
  selectActiveTasks,
  selectTaskError,
  selectTaskStatus,
} from '../../../store/slices/taskSlice';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import {
  countDueToday,
  formatFullDate,
  getGreeting,
  sortTasksByDeadline,
} from '../../../utils/date';

export default function HomeScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const tasks = useAppSelector(selectActiveTasks);
  const taskStatus = useAppSelector(selectTaskStatus);
  const taskError = useAppSelector(selectTaskError);

  const sortedTasks = sortTasksByDeadline(tasks);
  const dueToday = countDueToday(tasks);
  const firstName = profile.fullName.trim().split(/\s+/)[0] || 'Student';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <View style={styles.headerRow}>
            <View style={styles.greetingWrapper}>
              <Text style={styles.greeting}>{getGreeting()},</Text>
              <Text style={styles.name} numberOfLines={1}>
                {firstName}
              </Text>
              <Text style={styles.date}>{formatFullDate()}</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              hitSlop={8}
              onPress={() => router.push(ROUTES.PROFILE)}
              style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
            >
              <ProfileAvatar name={profile.fullName} uri={profile.avatarUri} size={48} />
            </Pressable>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.decorCircle} />
            <Text style={styles.summaryLabel}>TASK OVERVIEW</Text>

            <View style={styles.summaryMain}>
              <Text style={styles.summaryNumber}>{tasks.length}</Text>
              <Text style={styles.summaryCaption}>
                {tasks.length === 1 ? 'active task' : 'active tasks'}
              </Text>
            </View>

            <View style={styles.summaryFooter}>
              <Ionicons name="calendar-outline" size={14} color={colors.onPrimaryMuted} />
              <Text style={styles.summaryFooterText}>
                {dueToday > 0
                  ? `${dueToday} ${dueToday === 1 ? 'task' : 'tasks'} due today`
                  : 'Nothing due today'}
              </Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <SectionTitle
              title="Your Tasks"
              caption={tasks.length ? 'Sorted by deadline' : undefined}
            />
          </View>

          {taskStatus === 'loading' && sortedTasks.length === 0 ? (
            <LoadingState message="Loading your tasks..." />
          ) : taskStatus === 'failed' && sortedTasks.length === 0 ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="Couldn't load tasks"
              message={taskError ?? 'Check that the backend is running, then try again.'}
              actionLabel="Try again"
              onAction={() => {
                void dispatch(fetchTasks());
              }}
            />
          ) : sortedTasks.length > 0 ? (
            <>
              {taskStatus === 'failed' && taskError ? (
                <FormMessage message={taskError} style={styles.errorBanner} />
              ) : null}
              <View style={styles.list}>
                {sortedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onPress={() => router.push(taskDetailPath(task.id))}
                  />
                ))}
              </View>
            </>
          ) : (
            <EmptyState
              icon="checkbox-outline"
              title="No tasks yet"
              message="Add your first task and CampusFlow will keep the deadline in one calm place."
              actionLabel="Add your first task"
              onAction={() => router.push(ROUTES.ADD_TASK)}
            />
          )}
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
    width: '100%',
  },
  inner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  greetingWrapper: {
    flex: 1,
    paddingRight: spacing.md,
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  name: {
    marginTop: 2,
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  date: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  avatarButton: {
    borderRadius: 999,
  },
  pressed: {
    opacity: 0.85,
  },
  summaryCard: {
    marginTop: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    padding: spacing.lg + 2,
    overflow: 'hidden',
    ...shadows.card,
  },
  decorCircle: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: colors.heroCircle,
    top: -50,
    right: -30,
  },
  summaryLabel: {
    color: colors.onPrimaryMuted,
    fontSize: typography.sizes.xs - 1,
    fontWeight: typography.weights.semibold,
    letterSpacing: 1,
  },
  summaryMain: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: spacing.sm,
  },
  summaryNumber: {
    color: colors.white,
    fontSize: 40,
    lineHeight: 44,
    fontWeight: typography.weights.bold,
  },
  summaryCaption: {
    marginLeft: spacing.sm,
    marginBottom: 7,
    color: colors.onPrimaryMuted,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  summaryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.onPrimaryBorder,
  },
  summaryFooterText: {
    marginLeft: spacing.sm,
    color: colors.onPrimaryMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  sectionHeader: {
    marginTop: spacing.xl,
  },
  errorBanner: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
});

