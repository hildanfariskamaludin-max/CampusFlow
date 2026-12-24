/**
 * ==============================================================================
 * FUNGSI FILE: LoginScreen.tsx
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
import { useRouter } from 'expo-router'; // NAVIGASI: hook untuk pindah ke screen Register.
import { useState } from 'react'; // REACT HOOK: menyimpan input dan status form.
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import FormMessage from '../../../components/common/FormMessage';
import CustomInput from '../../../components/inputs/CustomInput';
import ROUTES from '../../../constants/routes';
import { useAppDispatch } from '../../../store/hooks'; // REDUX: mengambil dispatch bertipe dari store.
import { login } from '../../../store/slices/authSlice'; // AUTH + API: thunk login mengirim email/password ke backend.
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { hasMinLength, isRequired, isValidEmail, isWithinMaxLength } from '../../../utils/formatters';
import AuthLayout from '../components/AuthLayout';

type LoginErrors = {
  email?: string;
  password?: string;
};

export default function LoginScreen() {
  const router = useRouter(); // NAVIGASI: inisialisasi router.
  const dispatch = useAppDispatch(); // REDUX: inisialisasi dispatcher.

  // STATE: manajemen data form dan error.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    if (isSubmitting) return;

    const nextErrors: LoginErrors = {};

    if (!isRequired(email)) {
      nextErrors.email = 'Email is required.';
    } else if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!isRequired(password)) {
      nextErrors.password = 'Password is required.';
    } else if (!hasMinLength(password, 6)) {
      nextErrors.password = 'Use at least 6 characters.';
    } else if (!isWithinMaxLength(password, 72)) {
      nextErrors.password = 'Use 72 characters or fewer.';
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await dispatch(login({ email, password })).unwrap();
    } catch (error) {
      setSubmitError(typeof error === 'string' ? error : 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout tagline="Stay on top of every class, deadline, and campus plan.">
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to continue managing your tasks.</Text>

      <View style={styles.form}>
        <CustomInput
          label="Email address"
          icon="mail-outline"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setSubmitError(null);
            if (errors.email) setErrors((previous) => ({ ...previous, email: undefined }));
          }}
          placeholder="you@gmail.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={errors.email}
          returnKeyType="next"
        />

        <CustomInput
          label="Password"
          icon="lock-closed-outline"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setSubmitError(null);
            if (errors.password) setErrors((previous) => ({ ...previous, password: undefined }));
          }}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          error={errors.password}
          returnKeyType="go"
          onSubmitEditing={() => {
            void handleLogin();
          }}
        />

        {submitError ? <FormMessage message={submitError} style={styles.submitError} /> : null}

        <PrimaryButton
          title="Login"
          icon="log-in-outline"
          onPress={() => {
            void handleLogin();
          }}
          loading={isSubmitting}
          style={styles.submit}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to CampusFlow?</Text>
          <SecondaryButton
            title="Create an account"
            onPress={() => router.push(ROUTES.REGISTER)}
            disabled={isSubmitting}
            style={styles.footerButton}
          />
        </View>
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
    marginBottom: spacing.lg,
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
  footer: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerText: {
    marginBottom: spacing.md,
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  footerButton: {
    alignSelf: 'stretch',
  },
});

