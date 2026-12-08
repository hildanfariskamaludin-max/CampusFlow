/**
 * profileService
 * Reserved for the profile API integration.
 *
 * The profile is edited in local Redux state only during the frontend stage.
 * These endpoint paths document the planned REST contract.
 */
export const PROFILE_ENDPOINTS: Record<string, string> = {
  me: '/profile',
  update: '/profile',
  changePassword: '/profile/password',
};

export default PROFILE_ENDPOINTS;
