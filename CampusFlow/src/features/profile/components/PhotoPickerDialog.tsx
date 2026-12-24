/**
 * ==============================================================================
 * FUNGSI FILE: PhotoPickerDialog.tsx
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

import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import type { IoniconName } from '../../../types/icons';

type PhotoPickerDialogProps = {
  visible: boolean;
  canRemove: boolean;
  showCamera?: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onChooseFromLibrary: () => void;
  onRemove: () => void;
};

type OptionRowProps = {
  icon: IoniconName;
  label: string;
  onPress: () => void;
  isLast?: boolean;
};

function OptionRow({ icon, label, onPress, isLast = false }: OptionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        !isLast && styles.optionDivider,
        pressed && styles.optionPressed,
      ]}
    >
      <View style={styles.optionIcon}>
        <Ionicons name={icon} size={19} color={colors.secondary} />
      </View>
      <Text style={styles.optionLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.iconMuted} />
    </Pressable>
  );
}

/** Action sheet-style dialog for changing the profile photo. */
export default function PhotoPickerDialog({
  visible,
  canRemove,
  showCamera = true,
  onClose,
  onTakePhoto,
  onChooseFromLibrary,
  onRemove,
}: PhotoPickerDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <Text style={styles.title}>Profile photo</Text>
          <Text style={styles.message}>Choose where your new photo comes from.</Text>

          <View style={styles.options}>
            {showCamera ? (
              <OptionRow
                icon="camera-outline"
                label="Take Photo"
                onPress={onTakePhoto}
              />
            ) : null}
            <OptionRow
              icon="images-outline"
              label="Choose from Gallery"
              onPress={onChooseFromLibrary}
              isLast={!canRemove}
            />
            {canRemove ? (
              <OptionRow icon="trash-outline" label="Remove Photo" onPress={onRemove} isLast />
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            onPress={onClose}
            style={({ pressed }) => [styles.cancel, pressed && styles.cancelPressed]}
          >
            <Text style={styles.cancelLabel}>Cancel</Text>
          </Pressable>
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
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  message: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.md,
    textAlign: 'center',
  },
  options: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    backgroundColor: colors.screen,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
  },
  optionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionPressed: {
    backgroundColor: colors.lightBlue,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  optionLabel: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  cancel: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
    minHeight: 50,
    borderRadius: radius.lg,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelPressed: {
    opacity: 0.8,
  },
  cancelLabel: {
    color: colors.primary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
});

