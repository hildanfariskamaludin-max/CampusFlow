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

  const [form, setForm] = useState<ProfileForm>({
    fullName: profile.fullName,
    email: profile.email,
    studentId: profile.studentId,
  });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [avatarUri, setAvatarUri] = useState<string | null>(profile.avatarUri ?? null);
  const [isPhotoDialogVisible, setIsPhotoDialogVisible] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const updateField = (field: keyof ProfileForm) => (value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const handlePickedImage = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;

    const asset = result.assets[0];
    if (asset?.uri) {
      setAvatarUri(asset.uri);
      setAvatarError(null);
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
      });
      handlePickedImage(result);
    } catch {
      setAvatarError('Gallery is not available on this device.');
    }
  };

  const removePhoto = () => {
    setIsPhotoDialogVisible(false);
    setAvatarUri(null);
    setAvatarError(null);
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
        avatarUri,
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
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
                onPress={() => setIsPhotoDialogVisible(true)}
                style={styles.changePhotoButton}
              />

              <Text style={styles.avatarHint}>
                Pick a photo from your camera or gallery. The preview is saved locally for this
                demo.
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
  saveButton: {
    marginTop: spacing.xl,
  },
});
