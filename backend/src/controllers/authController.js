import { getUserProfile, loginUser, registerUser } from '../services/authService.js';
import { revokeAuthToken } from '../utils/token.js';
import { validateLoginInput, validateRegisterInput } from '../validators/authValidator.js';

export async function register(req, res) {
  const input = validateRegisterInput(req.body);
  const { user, token } = await registerUser(input);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: { user, token },
  });
}

export async function login(req, res) {
  const input = validateLoginInput(req.body);
  const { user, token } = await loginUser(input);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token },
  });
}

export async function logout(req, res) {
  revokeAuthToken(req.user.token);

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
}

export async function me(req, res) {
  const user = await getUserProfile(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: { user },
  });
}
