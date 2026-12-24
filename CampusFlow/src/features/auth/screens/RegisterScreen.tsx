/**
 * ==============================================================================
 * FUNGSI FILE: RegisterScreen.tsx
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
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import FormMessage from '../../../components/common/FormMessage';
import CustomInput from '../../../components/inputs/CustomInput';
import ROUTES from '../../../constants/routes';
import { useAppDispatch } from '../../../store/hooks';
import { register } from '../../../store/slices/authSlice';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import {
  hasMinLength,
  isGmailAddress,
  isRequired,
  isWithinMaxLength,
} from '../../../utils/formatters';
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
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<RegisterForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof RegisterForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setSubmitError(null);
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handleRegister = async () => {
    if (isSubmitting) return;

    const nextErrors: RegisterErrors = {};

    if (!isRequired(form.fullName)) {
      nextErrors.fullName = 'Full name is required.';
    } else if (!isWithinMaxLength(form.fullName.trim(), 120)) {
      nextErrors.fullName = 'Use 120 characters or fewer.';
    }

    if (!isRequired(form.email)) {
      nextErrors.email = 'Gmail address is required.';
    } else if (!isGmailAddress(form.email)) {
      nextErrors.email = 'Use a Gmail address (@gmail.com).';
    }

    if (!isRequired(form.password)) {
      nextErrors.password = 'Password is required.';
    } else if (!hasMinLength(form.password, 6)) {
      nextErrors.password = 'Use at least 6 characters.';
    } else if (!isWithinMaxLength(form.password, 72)) {
      nextErrors.password = 'Use 72 characters or fewer.';
    }

    if (!isRequired(form.confirmPassword)) {
      nextErrors.confirmPassword = 'Please repeat your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await dispatch(
        register({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
        })
      ).unwrap();
    } catch (error) {
      setSubmitError(
        typeof error === 'string' ? error : 'Unable to create your account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
          onSubmitEditing={() => {
            void handleRegister();
          }}
        />

        {submitError ? <FormMessage message={submitError} style={styles.submitError} /> : null}

        <PrimaryButton
          title="Register"
          icon="person-add-outline"
          onPress={() => {
            void handleRegister();
          }}
          loading={isSubmitting}
          style={styles.submit}
        />

        <SecondaryButton
          title="Back to login"
          variant="soft"
          onPress={() => router.back()}
          disabled={isSubmitting}
          style={styles.backButton}
        />
      </View>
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
  submitError: {
    marginBottom: spacing.md,
  },
  submit: {
    marginTop: spacing.xs,
  },
  backButton: {
    marginTop: spacing.md,
  },
});

