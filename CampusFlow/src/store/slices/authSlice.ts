import { createSlice } from '@reduxjs/toolkit';

import type { RootState } from '../index';

/**
 * Authentication state.
 *
 * The frontend stage has no backend yet, so `login` only opens a local demo
 * session. No credentials are stored, validated, or treated as secure.
 */
type AuthState = {
  isAuthenticated: boolean;
};

const initialState: AuthState = {
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    startDemoSession: (state) => {
      state.isAuthenticated = true;
    },
    endSession: (state) => {
      state.isAuthenticated = false;
    },
  },
});

export const { startDemoSession, endSession } = authSlice.actions;

export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;

export default authSlice.reducer;
