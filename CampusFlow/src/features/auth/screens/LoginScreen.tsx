import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import CustomInput from '../../../components/inputs/CustomInput';
import ROUTES from '../../../constants/routes';
import { useAppDispatch } from '../../../store/hooks';
import { startDemoSession } from '../../../store/slices/authSlice';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { hasMinLength, isRequired, isValidEmail } from '../../../utils/formatters';
import AuthLayout from '../components/AuthLayout';

type LoginErrors = {
  email?: string;
  password?: string;
};

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});

  const handleLogin = () => {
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
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      dispatch(startDemoSession());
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
            if (errors.email) setErrors((previous) => ({ ...previous, email: undefined }));
          }}
          placeholder="you@student.umm.ac.id"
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
            if (errors.password) setErrors((previous) => ({ ...previous, password: undefined }));
          }}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          error={errors.password}
          returnKeyType="go"
          onSubmitEditing={handleLogin}
        />

        <PrimaryButton
          title="Login"
          icon="log-in-outline"
          onPress={handleLogin}
          style={styles.submit}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to CampusFlow?</Text>
          <SecondaryButton
            title="Create an account"
            onPress={() => router.push(ROUTES.REGISTER)}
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
