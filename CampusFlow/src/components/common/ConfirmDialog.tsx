/**
 * ==============================================================================
 * FUNGSI FILE: ConfirmDialog.tsx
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
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import type { IoniconName } from '../../types/icons';
import PrimaryButton from '../buttons/PrimaryButton';
import SecondaryButton from '../buttons/SecondaryButton';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  showCancel?: boolean;
  icon?: IoniconName;
};

/**
 * In-app confirmation dialog, used instead of the system Alert so the
 * blue-white palette stays consistent on every platform.
 */
export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  showCancel = true,
  icon = 'alert-circle-outline',
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.iconCircle}>
            <Ionicons name={icon} size={26} color={colors.secondary} />
          </View>

          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <PrimaryButton title={confirmLabel} onPress={onConfirm} style={styles.action} />

          {showCancel ? (
            <SecondaryButton
              title={cancelLabel}
              variant="soft"
              onPress={onCancel}
              style={styles.action}
            />
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  message: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.md,
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
  },
});

