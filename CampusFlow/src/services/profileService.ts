import type { AuthUser } from './authService';
import api from './api';

/**
 * Profile API client.
 * Name, email, NIM, and password are stored in MySQL. Avatar images are kept
 * on-device (see `avatarStorage.ts`), so `avatarUrl` is not sent from the app.
 */
export type ProfileUpdateInput = {
  fullName: string;
  email: string;
  studentId: string | null;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

type ProfilePayload = {
  success: boolean;
  message: string;
  data: { user: AuthUser };
};

type MessagePayload = {
  success: boolean;
  message: string;
};

export const PROFILE_ENDPOINTS = {
  me: '/profile',
  update: '/profile',
  changePassword: '/profile/password',
} as const;

export async function getProfileRequest(): Promise<AuthUser> {
  const response = await api.get<ProfilePayload>(PROFILE_ENDPOINTS.me);
  return response.data.data.user;
}

export async function updateProfileRequest(input: ProfileUpdateInput): Promise<AuthUser> {
  const response = await api.patch<ProfilePayload>(PROFILE_ENDPOINTS.update, {
    fullName: input.fullName,
    email: input.email,
    studentId: input.studentId,
  });

  return response.data.data.user;
}

export async function changePasswordRequest(input: ChangePasswordInput): Promise<string> {
  const response = await api.patch<MessagePayload>(PROFILE_ENDPOINTS.changePassword, {
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
  });

  return response.data.message;
}

export default { getProfileRequest, updateProfileRequest, changePasswordRequest };
