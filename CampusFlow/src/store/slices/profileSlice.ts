/**
 * ==============================================================================
 * FUNGSI FILE: profileSlice.ts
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
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { loadAvatarForUser } from '../../services/avatarStorage';
import { getApiErrorMessage } from '../../services/api';
import type { AuthUser } from '../../services/authService';
import {
  changePasswordRequest,
  getProfileRequest,
  updateProfileRequest,
  type ChangePasswordInput,
  type ProfileUpdateInput,
} from '../../services/profileService';
import { saveStoredSession } from '../../services/sessionStorage';
import type { Profile } from '../../types/models';
import type { RootState } from '../index';
import {
  endSession,
  login,
  refreshSession,
  register,
  restoreSession,
  setAuthUser,
} from './authSlice';

/**
 * Profile state.
 * Name, email, and NIM come from the MySQL-backed profile API; the avatar is
 * loaded from device-local storage for the signed-in account.
 */
export const EMPTY_PROFILE: Profile = {
  fullName: '',
  email: '',
  studentId: '',
  avatarUri: null,
};

const profileFromUser = (user: AuthUser): Profile => ({
  fullName: user.fullName,
  email: user.email,
  studentId: user.studentId ?? '',
  avatarUri: user.avatarUrl ?? null,
});

/** Updates backend-owned fields without overwriting the local avatar. */
const applyBackendFields = (state: Profile, user: AuthUser): void => {
  state.fullName = user.fullName;
  state.email = user.email;
  state.studentId = user.studentId ?? '';
};

const initialState: Profile = { ...EMPTY_PROFILE };

type ProfileThunkConfig = { state: RootState; rejectValue: string };

export const fetchProfile = createAsyncThunk<AuthUser, void, ProfileThunkConfig>(
  'profile/fetchProfile',
  async (_, { getState, dispatch, rejectWithValue }) => {
    if (!getState().auth.user) return rejectWithValue('You are not signed in.');

    try {
      const user = await getProfileRequest();
      const { token } = getState().auth;

      if (token) {
        await saveStoredSession({ token, user }).catch(() => {
          // The API profile remains the source of truth even if the cache write fails.
        });
      }

      dispatch(setAuthUser(user));
      return user;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load your profile.'));
    }
  }
);

export const loadLocalAvatar = createAsyncThunk<string | null, void, { state: RootState }>(
  'profile/loadLocalAvatar',
  async (_, { getState }) => {
    const userId = getState().auth.user?.id;
    if (!userId) return null;

    try {
      return await loadAvatarForUser(userId);
    } catch {
      return null;
    }
  }
);

export const updateProfile = createAsyncThunk<AuthUser, ProfileUpdateInput, ProfileThunkConfig>(
  'profile/updateProfile',
  async (input, { getState, dispatch, rejectWithValue }) => {
    if (!getState().auth.user) return rejectWithValue('You are not signed in.');

    try {
      const user = await updateProfileRequest(input);
      const { token } = getState().auth;

      if (token) {
        await saveStoredSession({ token, user }).catch(() => {
          // Ignore cache write failures; the profile update itself succeeded.
        });
      }

      dispatch(setAuthUser(user));
      return user;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to update your profile.'));
    }
  }
);

export const changePassword = createAsyncThunk<void, ChangePasswordInput, { rejectValue: string }>(
  'profile/changePassword',
  async (input, { rejectWithValue }) => {
    try {
      await changePasswordRequest(input);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to update your password.'));
    }
  }
);

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setAvatarUri: (state, action: PayloadAction<string | null>) => {
      state.avatarUri = action.payload;
    },
    resetProfile: () => ({ ...EMPTY_PROFILE }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        Object.assign(state, EMPTY_PROFILE, profileFromUser(action.payload.user));
      })
      .addCase(register.fulfilled, (state, action) => {
        Object.assign(state, EMPTY_PROFILE, profileFromUser(action.payload.user));
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        Object.assign(
          state,
          EMPTY_PROFILE,
          action.payload ? profileFromUser(action.payload.user) : EMPTY_PROFILE
        );
      })
      .addCase(refreshSession.fulfilled, (state, action) => {
        applyBackendFields(state, action.payload);
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        applyBackendFields(state, action.payload);
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        applyBackendFields(state, action.payload);
      })
      .addCase(loadLocalAvatar.fulfilled, (state, action) => {
        state.avatarUri = action.payload;
      })
      .addCase(endSession, () => ({ ...EMPTY_PROFILE }));
  },
});

export const { setAvatarUri, resetProfile } = profileSlice.actions;

export const selectProfile = (state: RootState) => state.profile;

export default profileSlice.reducer;

