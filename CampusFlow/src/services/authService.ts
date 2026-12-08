/**
 * authService
 * Reserved for the authentication API integration.
 *
 * The current frontend stage runs on a local demo session only and never
 * sends credentials anywhere. These endpoint paths document the planned
 * contract for the backend stage.
 */
export const AUTH_ENDPOINTS: Record<string, string> = {
  login: '/auth/login',
  register: '/auth/register',
  me: '/auth/me',
};

export default AUTH_ENDPOINTS;
