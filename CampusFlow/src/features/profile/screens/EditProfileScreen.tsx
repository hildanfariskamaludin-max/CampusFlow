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
import ProfileAvatar from '../../../components/common/ProfileAvatar';
import ScreenHeader from '../../../components/common/ScreenHeader';
import CustomInput from '../../../components/inputs/CustomInput';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectProfile, updateProfile } from '../../../store/slices/profileSlice';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { isRequired, isValidEmail } from '../../../utils/formatters';

type ProfileForm = {
  fullName: string;
  email: string;
  studentId: string;
};

type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

export default function EditProfileScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);

  const [form, setForm] = useState<ProfileForm>({
    fullName: profile.fullName,
    email: profile.email,
    studentId: profile.studentId,
  });
  const [errors, setErrors] = useState<ProfileErrors>({});

  const updateField = (field: keyof ProfileForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handleSave = () => {
    const nextErrors: ProfileErrors = {};

    if (!isRequired(form.fullName)) nextErrors.fullName = 'Full name is required.';

    if (!isRequired(form.email)) {
      nextErrors.email = 'Email is required.';
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!isRequired(form.studentId)) nextErrors.studentId = 'Student ID (NIM) is required.';

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    dispatch(
      updateProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        studentId: form.studentId.trim(),
      })
    );
    router.back();
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title="Edit Profile" />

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
            <View style={styles.avatarSection}>
              <ProfileAvatar name={form.fullName || profile.fullName} size={96} />
              <Text style={styles.avatarHint}>
                Your initials follow your full name. Photo upload is not available yet.
              </Text>
            </View>

            <View style={styles.card}>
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
                label="Email address"
                icon="mail-outline"
                value={form.email}
                onChangeText={updateField('email')}
                placeholder="you@student.umm.ac.id"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                error={errors.email}
              />

              <CustomInput
                label="Student ID (NIM)"
                icon="id-card-outline"
                value={form.studentId}
                onChangeText={updateField('studentId')}
                placeholder="e.g. 202310370311001"
                keyboardType="number-pad"
                autoCapitalize="none"
                error={errors.studentId}
                style={styles.lastField}
              />
            </View>

            <PrimaryButton
              title="Save Changes"
              icon="checkmark-circle-outline"
              onPress={handleSave}
              style={styles.saveButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  avatarHint: {
    marginTop: spacing.md,
    maxWidth: 260,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
    textAlign: 'center',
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
  saveButton: {
    marginTop: spacing.xl,
  },
});
