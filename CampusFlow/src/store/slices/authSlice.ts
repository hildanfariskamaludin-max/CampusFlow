/**
 * ==============================================================================
 * FUNGSI FILE: authSlice.ts
 * File ini digunakan untuk mengelola State Management Redux secara global.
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
import { createAction, createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { getApiErrorMessage } from '../../services/api';
import * as authService from '../../services/authService';
import type { AuthSession, AuthUser } from '../../services/authService';
import { cancelAllTaskReminders } from '../../services/notificationService';
import { clearAllReminderMaps } from '../../services/reminderStorage';
import {
  clearStoredSession,
  loadStoredSession,
  saveStoredSession,
} from '../../services/sessionStorage';
import type { RootState } from '../index';

/**
 * Authentication state.
 * The JWT and a cached user snapshot are persisted in AsyncStorage so the app
 * can restore a session on launch, then revalidate it through `/auth/me`.
 */
export type AuthStatus = 'restoring' | 'unauthenticated' | 'authenticated';

type AuthState = {
  status: AuthStatus;
  token: string | null;
  user: AuthUser | null;
};

const initialState: AuthState = {
  status: 'restoring',
  token: null,
  user: null,
};

/** Clears the local session and resets dependent slices. */
export const endSession = createAction('auth/endSession');

/** Reads the saved session from device storage (the loading gate waits for this). */
export const restoreSession = createAsyncThunk<AuthSession | null>(
  'auth/restoreSession',
  async () => loadStoredSession()
);

/** Revalidates a restored session in the background and refreshes the cached user. */
export const refreshSession = createAsyncThunk<AuthUser, void, { state: RootState }>(
  'auth/refreshSession',
  async (_, { getState }) => {
    const user = await authService.meRequest();
    const { token } = getState().auth;

    if (token) {
      await saveStoredSession({ token, user });
    }

    return user;
  }
);

export const login = createAsyncThunk<
  AuthSession,
  { email: string; password: string },
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const session = await authService.loginRequest(credentials.email, credentials.password);
    await saveStoredSession(session);
    return session;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to sign in. Please try again.'));
  }
});

export const register = createAsyncThunk<
  AuthSession,
  { fullName: string; email: string; password: string },
  { rejectValue: string }
>('auth/register', async (input, { rejectWithValue }) => {
  try {
    const session = await authService.registerRequest(
      input.fullName,
      input.email,
      input.password
    );
    await saveStoredSession(session);
    return session;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to create your account.'));
  }
});

export const logout = createAsyncThunk('auth/logout', async (_, { dispatch, getState }) => {
  const token = (getState() as RootState).auth.token;

  try {
    if (token) {
      await authService.logoutRequest();
    }
  } finally {
    dispatch(endSession());
    await Promise.all([clearStoredSession(), cancelAllTaskReminders(), clearAllReminderMaps()]);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser: (state, action: PayloadAction<AuthUser>) => {
      if (state.status === 'authenticated') {
        state.user = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.status = 'authenticated';
          state.token = action.payload.token;
          state.user = action.payload.user;
        } else {
          state.status = 'unauthenticated';
          state.token = null;
          state.user = null;
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.status = 'unauthenticated';
        state.token = null;
        state.user = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(refreshSession.fulfilled, (state, action) => {
        if (state.status === 'authenticated') {
          state.user = action.payload;
        }
      })
      .addCase(endSession, (state) => {
        state.status = 'unauthenticated';
        state.token = null;
        state.user = null;
      });
  },
});

export const { setAuthUser } = authSlice.actions;

export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.status === 'authenticated';

export default authSlice.reducer;

