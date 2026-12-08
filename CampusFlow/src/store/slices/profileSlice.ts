import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { DEMO_PROFILE } from '../../constants/demoData';
import type { Profile } from '../../types/models';
import type { RootState } from '../index';

/**
 * Profile state. Temporary local values until the profile API exists.
 */
const initialState: Profile = {
  ...DEMO_PROFILE,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateProfile: (state, action: PayloadAction<Partial<Profile>>) => {
      Object.assign(state, action.payload);
    },
  },
});

export const { updateProfile } = profileSlice.actions;

export const selectProfile = (state: RootState) => state.profile;

export default profileSlice.reducer;
