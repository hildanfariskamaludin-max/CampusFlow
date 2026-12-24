
import api from './api';


export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  studentId: string | null;
  avatarUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

type AuthPayload = {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    token: string;
  };
};

type MePayload = {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
};

export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  logout: '/auth/logout',
  register: '/auth/register',
  me: '/auth/me',
} as const;

export async function loginRequest(email: string, password: string): Promise<AuthSession> {
  const response = await api.post<AuthPayload>(AUTH_ENDPOINTS.login, {
    email: email.trim(),
    password,
  });

  return {
    token: response.data.data.token,
    user: response.data.data.user,
  };
}

export async function registerRequest(
  fullName: string,
  email: string,
  password: string
): Promise<AuthSession> {
  const response = await api.post<AuthPayload>(AUTH_ENDPOINTS.register, {
    fullName: fullName.trim(),
    email: email.trim(),
    password,
  });

  return {
    token: response.data.data.token,
    user: response.data.data.user,
  };
}

export async function logoutRequest(): Promise<void> {
  await api.post(AUTH_ENDPOINTS.logout);
}

export async function meRequest(): Promise<AuthUser> {
  const response = await api.get<MePayload>(AUTH_ENDPOINTS.me);
  return response.data.data.user;
}

export default { loginRequest, registerRequest, logoutRequest, meRequest };

