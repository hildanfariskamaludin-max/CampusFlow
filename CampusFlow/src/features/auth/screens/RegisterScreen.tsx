import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import CustomInput from '../../../components/inputs/CustomInput';
import ROUTES from '../../../constants/routes';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { hasMinLength, isGmailAddress, isRequired } from '../../../utils/formatters';
import AuthLayout from '../components/AuthLayout';

type RegisterForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;

const INITIAL_FORM: RegisterForm = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function RegisterScreen() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [isDialogVisible, setIsDialogVisible] = useState(false);

  const updateField = (field: keyof RegisterForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handleRegister = () => {
    const nextErrors: RegisterErrors = {};

    if (!isRequired(form.fullName)) nextErrors.fullName = 'Full name is required.';

    if (!isRequired(form.email)) {
      nextErrors.email = 'Gmail address is required.';
    } else if (!isGmailAddress(form.email)) {
      nextErrors.email = 'Use a Gmail address (@gmail.com).';
    }

    if (!isRequired(form.password)) {
      nextErrors.password = 'Password is required.';
    } else if (!hasMinLength(form.password, 6)) {
      nextErrors.password = 'Use at least 6 characters.';
    }

    if (!isRequired(form.confirmPassword)) {
      nextErrors.confirmPassword = 'Please repeat your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setIsDialogVisible(true);
    }
  };

  const closeDialog = () => {
    setIsDialogVisible(false);
    setForm(INITIAL_FORM);
    router.replace(ROUTES.LOGIN);
  };

  return (
    <AuthLayout tagline="Create your student space and plan the semester with confidence.">
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>
        Sign up with your Gmail address, then start organising your tasks.
      </Text>

      <View style={styles.form}>
        <CustomInput
          label="Full name"
          icon="person-outline"
          value={form.fullName}
          onChangeText={updateField('fullName')}
          placeholder="Your full name"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          error={errors.fullName}
        />

        <CustomInput
          label="Gmail address"
          icon="mail-outline"
          value={form.email}
          onChangeText={updateField('email')}
          placeholder="you@gmail.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={errors.email}
        />

        <CustomInput
          label="Password"
          icon="lock-closed-outline"
          value={form.password}
          onChangeText={updateField('password')}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
          error={errors.password}
        />

        <CustomInput
          label="Repeat password"
          icon="lock-closed-outline"
          value={form.confirmPassword}
          onChangeText={updateField('confirmPassword')}
          placeholder="Re-type your password"
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
          error={errors.confirmPassword}
          returnKeyType="go"
          onSubmitEditing={handleRegister}
        />

        <PrimaryButton
          title="Register"
          icon="person-add-outline"
          onPress={handleRegister}
          style={styles.submit}
        />

        <SecondaryButton
          title="Back to login"
          variant="soft"
          onPress={() => router.back()}
          style={styles.backButton}
        />
      </View>

      <ConfirmDialog
        visible={isDialogVisible}
        icon="shield-checkmark-outline"
        title="Frontend preview"
        message="Accounts are not saved in this build. Nothing you typed is stored; continue to the Login screen to open a local demo session."
        confirmLabel="Go to Login"
        showCancel={false}
        onConfirm={closeDialog}
        onCancel={closeDialog}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  subtitle: {
    marginTop: spacing.xs + 2,
    marginBottom: spacing.xl,
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    lineHeight: typography.lineHeights.md,
  },
  form: {
    marginTop: spacing.sm,
  },
  submit: {
    marginTop: spacing.xs,
  },
  backButton: {
    marginTop: spacing.md,
  },
});
