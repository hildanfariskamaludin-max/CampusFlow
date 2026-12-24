/**
 * ==============================================================================
 * FUNGSI FILE: EditProfileScreen.tsx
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
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import FormMessage from '../../../components/common/FormMessage';
import ProfileAvatar from '../../../components/common/ProfileAvatar';
import ScreenHeader from '../../../components/common/ScreenHeader';
import CustomInput from '../../../components/inputs/CustomInput';
import useStatusBar from '../../../hooks/useStatusBar';
import { persistAvatarForUser } from '../../../services/avatarStorage';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectAuthUser } from '../../../store/slices/authSlice';
import {
  selectProfile,
  setAvatarUri as setStoredAvatarUri,
  updateProfile,
} from '../../../store/slices/profileSlice';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { isRequired, isValidEmail, isWithinMaxLength } from '../../../utils/formatters';
import PhotoPickerDialog from '../components/PhotoPickerDialog';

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
  const userId = useAppSelector(selectAuthUser)?.id ?? null;

  const [form, setForm] = useState<ProfileForm>({
    fullName: profile.fullName,
    email: profile.email,
    studentId: profile.studentId,
  });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [avatarUri, setAvatarUri] = useState<string | null>(profile.avatarUri ?? null);
  const [avatarMimeType, setAvatarMimeType] = useState<string | null>(null);
  const [isPhotoDialogVisible, setIsPhotoDialogVisible] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof ProfileForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setSubmitError(null);
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handlePickedImage = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;

    const asset = result.assets[0];
    if (asset?.uri) {
      const nextUri =
        Platform.OS === 'web' && asset.base64
          ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`
          : asset.uri;

      setAvatarUri(nextUri);
      setAvatarMimeType(asset.mimeType ?? null);
      setAvatarError(null);
      setSubmitError(null);
    }
  };

  const takePhoto = async () => {
    setIsPhotoDialogVisible(false);

    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setAvatarError('Allow camera access to take a profile photo.');
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: Platform.OS === 'web',
      });
      handlePickedImage(result);
    } catch {
      setAvatarError('Camera is not available on this device.');
    }
  };

  const chooseFromLibrary = async () => {
    setIsPhotoDialogVisible(false);

    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setAvatarError('Allow photo access to choose a profile picture.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: Platform.OS === 'web',
      });
      handlePickedImage(result);
    } catch {
      setAvatarError('Gallery is not available on this device.');
    }
  };

  const removePhoto = () => {
    setIsPhotoDialogVisible(false);
    setAvatarUri(null);
    setAvatarMimeType(null);
    setAvatarError(null);
    setSubmitError(null);
  };

  const handleSave = async () => {
    if (isSubmitting) return;

    const nextErrors: ProfileErrors = {};

    if (!isRequired(form.fullName)) {
      nextErrors.fullName = 'Full name is required.';
    } else if (!isWithinMaxLength(form.fullName.trim(), 120)) {
      nextErrors.fullName = 'Use 120 characters or fewer.';
    }

    if (!isRequired(form.email)) {
      nextErrors.email = 'Email is required.';
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    } else if (!isWithinMaxLength(form.email.trim(), 160)) {
      nextErrors.email = 'Use 160 characters or fewer.';
    }

    if (!isRequired(form.studentId)) {
      nextErrors.studentId = 'Student ID (NIM) is required.';
    } else if (!isWithinMaxLength(form.studentId.trim(), 30)) {
      nextErrors.studentId = 'Use 30 characters or fewer.';
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0) return;

    if (!userId) {
      setSubmitError('You are not signed in. Please sign in again.');
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(
        updateProfile({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          studentId: form.studentId.trim(),
        })
      ).unwrap();

      const storedAvatar = await persistAvatarForUser(
        userId,
        profile.avatarUri ?? null,
        avatarUri,
        avatarMimeType
      ).catch(() => avatarUri);

      dispatch(setStoredAvatarUri(storedAvatar));
      router.back();
    } catch (error) {
      setSubmitError(
        typeof error === 'string' ? error : 'Unable to save your profile. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
                disabled={isSubmitting}
                onPress={() => setIsPhotoDialogVisible(true)}
                style={({ pressed }) => [styles.avatarButton, pressed && styles.avatarButtonPressed]}
              >
                <ProfileAvatar
                  name={form.fullName || profile.fullName}
                  uri={avatarUri}
                  size={104}
                />
                <View style={styles.cameraBadge}>
                  <Ionicons name="camera" size={15} color={colors.white} />
                </View>
              </Pressable>

              <SecondaryButton
                title={avatarUri ? 'Change Photo' : 'Add Photo'}
                icon="camera-outline"
                variant="soft"
                disabled={isSubmitting}
                onPress={() => setIsPhotoDialogVisible(true)}
                style={styles.changePhotoButton}
              />

              <Text style={styles.avatarHint}>
                Pick a photo from your camera or gallery. Your photo is saved on this device for
                your account; name, email, and NIM stay in your CampusFlow account.
              </Text>
              {avatarError ? <Text style={styles.avatarError}>{avatarError}</Text> : null}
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
                placeholder="you@gmail.com"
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

            {submitError ? <FormMessage message={submitError} style={styles.submitError} /> : null}

            <PrimaryButton
              title="Save Changes"
              icon="checkmark-circle-outline"
              loading={isSubmitting}
              onPress={() => {
                void handleSave();
              }}
              style={styles.saveButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <PhotoPickerDialog
        visible={isPhotoDialogVisible}
        canRemove={avatarUri !== null}
        showCamera={Platform.OS !== 'web'}
        onClose={() => setIsPhotoDialogVisible(false)}
        onTakePhoto={takePhoto}
        onChooseFromLibrary={chooseFromLibrary}
        onRemove={removePhoto}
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
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  avatarButton: {
    position: 'relative',
  },
  avatarButtonPressed: {
    opacity: 0.9,
  },
  cameraBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhotoButton: {
    alignSelf: 'center',
    minWidth: 190,
    marginTop: spacing.md,
  },
  avatarHint: {
    marginTop: spacing.sm,
    maxWidth: 300,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
    textAlign: 'center',
  },
  avatarError: {
    marginTop: spacing.xs,
    maxWidth: 300,
    color: colors.secondary,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
    textAlign: 'center',
    fontWeight: typography.weights.medium,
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
  saveButton: {
    marginTop: spacing.lg,
  },
});

