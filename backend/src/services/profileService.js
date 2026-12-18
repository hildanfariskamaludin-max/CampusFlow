import bcrypt from 'bcryptjs';

import {
  findUserByEmail,
  findUserById,
  findUserByStudentId,
  updateUserById,
  updateUserPasswordById,
} from '../models/User.js';
import AppError from '../utils/AppError.js';
import { sanitizeUser } from './authService.js';

const SALT_ROUNDS = 10;

async function getExistingUser(userId) {
  const row = await findUserById(userId);

  if (!row) {
    throw new AppError('User not found', 404);
  }

  return row;
}

export async function getProfile(userId) {
  const row = await getExistingUser(userId);
  return sanitizeUser(row);
}

export async function updateProfile(userId, updates) {
  const existing = await getExistingUser(userId);

  if (updates.email !== undefined && updates.email !== existing.email) {
    const emailOwner = await findUserByEmail(updates.email);
    if (emailOwner && String(emailOwner.id) !== String(existing.id)) {
      throw new AppError('Email is already registered', 409);
    }
  }

  if (updates.studentId !== undefined && updates.studentId !== null) {
    const studentIdOwner = await findUserByStudentId(updates.studentId);
    if (studentIdOwner && String(studentIdOwner.id) !== String(existing.id)) {
      throw new AppError('Student ID is already registered', 409);
    }
  }

  const merged = {
    fullName: updates.fullName ?? existing.full_name,
    email: updates.email ?? existing.email,
    studentId: updates.studentId !== undefined ? updates.studentId : existing.student_id,
    avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : existing.avatar_url,
  };

  let row;
  try {
    row = await updateUserById(existing.id, merged);
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      const details = `${error.sqlMessage || ''} ${error.message || ''}`;
      if (details.includes('uq_users_email')) {
        throw new AppError('Email is already registered', 409);
      }
      if (details.includes('uq_users_student_id')) {
        throw new AppError('Student ID is already registered', 409);
      }
      throw new AppError('Email or student ID is already registered', 409);
    }
    throw error;
  }

  return sanitizeUser(row);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const existing = await getExistingUser(userId);

  const passwordMatches = await bcrypt.compare(currentPassword, existing.password);
  if (!passwordMatches) {
    throw new AppError('Current password is incorrect', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  const updated = await updateUserPasswordById(existing.id, passwordHash);
  if (!updated) {
    throw new AppError('User not found', 404);
  }
}

export default { getProfile, updateProfile, changePassword };
