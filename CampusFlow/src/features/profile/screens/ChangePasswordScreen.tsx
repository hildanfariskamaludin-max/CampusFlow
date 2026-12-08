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
import ScreenHeader from '../../../components/common/ScreenHeader';
import CustomInput from '../../../components/inputs/CustomInput';
import useStatusBar from '../../../hooks/useStatusBar';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { hasMinLength, isRequired } from '../../../utils/formatters';

type PasswordForm = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type PasswordErrors = Partial<Record<keyof PasswordForm, string>>;

export default function ChangePasswordScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const [form, setForm] = useState<PasswordForm>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [isDialogVisible, setIsDialogVisible] = useState(false);

  const updateField = (field: keyof PasswordForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handleSubmit = () => {
    const nextErrors: PasswordErrors = {};

    if (!isRequired(form.currentPassword)) {
      nextErrors.currentPassword = 'Current password is required.';
    }

    if (!isRequired(form.newPassword)) {
      nextErrors.newPassword = 'New password is required.';
    } else if (!hasMinLength(form.newPassword, 6)) {
      nextErrors.newPassword = 'Use at least 6 characters.';
    }

    if (!isRequired(form.confirmPassword)) {
      nextErrors.confirmPassword = 'Please re-type your new password.';
    } else if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setIsDialogVisible(true);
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
                Frontend preview only. Password updates will be connected to the backend in a
                later stage — nothing is saved or sent right now.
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
                onSubmitEditing={handleSubmit}
                style={styles.lastField}
              />
            </View>

            <PrimaryButton
              title="Update Password"
              icon="shield-checkmark-outline"
              onPress={handleSubmit}
              style={styles.submit}
            />

            <SecondaryButton
              title="Cancel"
              variant="soft"
              onPress={() => router.back()}
              style={styles.cancel}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={isDialogVisible}
        icon="information-circle-outline"
        title="Not connected yet"
        message="Passwords are not stored or verified in this frontend build. Your password was not changed."
        confirmLabel="Understood"
        showCancel={false}
        onConfirm={() => setIsDialogVisible(false)}
        onCancel={() => setIsDialogVisible(false)}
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
  submit: {
    marginTop: spacing.xl,
  },
  cancel: {
    marginTop: spacing.md,
  },
});
