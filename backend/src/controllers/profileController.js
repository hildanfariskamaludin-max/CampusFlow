import {
  changePassword,
  getProfile,
  updateProfile,
} from '../services/profileService.js';
import {
  validateChangePasswordInput,
  validateProfileUpdateInput,
} from '../validators/profileValidator.js';

export async function get(req, res) {
  const user = await getProfile(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully',
    data: { user },
  });
}

export async function update(req, res) {
  const updates = validateProfileUpdateInput(req.body);
  const user = await updateProfile(req.user.id, updates);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
}

export async function updatePassword(req, res) {
  const input = validateChangePasswordInput(req.body);
  await changePassword(req.user.id, input);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
}
