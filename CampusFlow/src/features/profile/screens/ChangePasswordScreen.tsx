/**
 * ==============================================================================
 * FUNGSI FILE: ChangePasswordScreen.tsx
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
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import FormMessage from '../../../components/common/FormMessage';
import ScreenHeader from '../../../components/common/ScreenHeader';
import CustomInput from '../../../components/inputs/CustomInput';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch } from '../../../store/hooks';
import { changePassword } from '../../../store/slices/profileSlice';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { hasMinLength, isRequired, isWithinMaxLength } from '../../../utils/formatters';

type PasswordForm = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type PasswordErrors = Partial<Record<keyof PasswordForm, string>>;

const EMPTY_FORM: PasswordForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export default function ChangePasswordScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<PasswordForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessVisible, setIsSuccessVisible] = useState(false);

  const updateField = (field: keyof PasswordForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setSubmitError(null);
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const nextErrors: PasswordErrors = {};

    if (!isRequired(form.currentPassword)) {
      nextErrors.currentPassword = 'Current password is required.';
    }

    if (!isRequired(form.newPassword)) {
      nextErrors.newPassword = 'New password is required.';
    } else if (!hasMinLength(form.newPassword, 6)) {
      nextErrors.newPassword = 'Use at least 6 characters.';
    } else if (!isWithinMaxLength(form.newPassword, 72)) {
      nextErrors.newPassword = 'Use 72 characters or fewer.';
    } else if (form.newPassword === form.currentPassword) {
      nextErrors.newPassword = 'New password must be different from the current password.';
    }

    if (!isRequired(form.confirmPassword)) {
      nextErrors.confirmPassword = 'Please re-type your new password.';
    } else if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await dispatch(
        changePassword({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        })
      ).unwrap();

      setForm(EMPTY_FORM);
      setIsSuccessVisible(true);
    } catch (error) {
      setSubmitError(
        typeof error === 'string' ? error : 'Unable to update your password. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title="Change Password" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.infoBanner}>
              <View style={styles.infoIcon}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.secondary} />
              </View>
              <Text style={styles.infoText}>
                Choose a password between 6 and 72 characters. After changing it, use the new
                password the next time you sign in; this device stays signed in.
              </Text>
            </View>

            <View style={styles.card}>
              <CustomInput
                label="Current Password"
                icon="lock-closed-outline"
                value={form.currentPassword}
                onChangeText={updateField('currentPassword')}
                placeholder="Current Password"
                secureTextEntry
                autoCapitalize="none"
                textContentType="password"
                error={errors.currentPassword}
              />

              <CustomInput
                label="New Password"
                icon="key-outline"
                value={form.newPassword}
                onChangeText={updateField('newPassword')}
                placeholder="New Password"
                secureTextEntry
                autoCapitalize="none"
                textContentType="newPassword"
                error={errors.newPassword}
              />

              <CustomInput
                label="Re-Type Password Again"
                icon="key-outline"
                value={form.confirmPassword}
                onChangeText={updateField('confirmPassword')}
                placeholder="Re-Type New Password"
                secureTextEntry
                autoCapitalize="none"
                textContentType="newPassword"
                error={errors.confirmPassword}
                returnKeyType="go"
                onSubmitEditing={() => {
                  void handleSubmit();
                }}
                style={styles.lastField}
              />
            </View>

            {submitError ? <FormMessage message={submitError} style={styles.submitError} /> : null}

            <PrimaryButton
              title="Update Password"
              icon="shield-checkmark-outline"
              loading={isSubmitting}
              onPress={() => {
                void handleSubmit();
              }}
              style={styles.submit}
            />

            <SecondaryButton
              title="Cancel"
              variant="soft"
              disabled={isSubmitting}
              onPress={() => router.back()}
              style={styles.cancel}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={isSuccessVisible}
        icon="checkmark-circle-outline"
        title="Password updated"
        message="Your password has been changed. Use the new password the next time you sign in."
        confirmLabel="Done"
        showCancel={false}
        onConfirm={() => {
          setIsSuccessVisible(false);
          router.back();
        }}
        onCancel={() => {
          setIsSuccessVisible(false);
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.screen,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
    width: '100%',
  },
  inner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.lightBlue,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  infoText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
  },
  card: {
    marginTop: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  lastField: {
    marginBottom: 0,
  },
  submitError: {
    marginTop: spacing.lg,
  },
  submit: {
    marginTop: spacing.lg,
  },
  cancel: {
    marginTop: spacing.md,
  },
});

