import bcrypt from 'bcryptjs';

import { createUser, findUserByEmail, findUserById } from '../models/User.js';
import AppError from '../utils/AppError.js';
import { signAuthToken } from '../utils/token.js';

const SALT_ROUNDS = 10;

export function sanitizeUser(user) {
  if (!user) return null;

  return {
    id: String(user.id),
    fullName: user.full_name,
    email: user.email,
    studentId: user.student_id ?? null,
    avatarUrl: user.avatar_url ?? null,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

export async function registerUser({ fullName, email, password }) {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let row;
  try {
    row = await createUser({ fullName, email, passwordHash });
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new AppError('Email is already registered', 409);
    }
    throw error;
  }

  const user = sanitizeUser(row);
  return { user, token: signAuthToken(user) };
}

export async function loginUser({ email, password }) {
  const row = await findUserByEmail(email);
  if (!row) {
    throw new AppError('Invalid email or password', 401);
  }

  const passwordMatches = await bcrypt.compare(password, row.password);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = sanitizeUser(row);
  return { user, token: signAuthToken(user) };
}

export async function getUserProfile(userId) {
  const row = await findUserById(userId);
  if (!row) {
    throw new AppError('User not found', 404);
  }

  return sanitizeUser(row);
}

export default { registerUser, loginUser, getUserProfile, sanitizeUser };
