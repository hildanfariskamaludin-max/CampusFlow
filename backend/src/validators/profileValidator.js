import AppError from '../utils/AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FULL_NAME_MAX_LENGTH = 120;
const EMAIL_MAX_LENGTH = 160;
const STUDENT_ID_MAX_LENGTH = 30;
const AVATAR_URL_MAX_LENGTH = 500;
const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 72;

const asObject = (value) => (value && typeof value === 'object' ? value : {});
const asString = (value) => (typeof value === 'string' ? value : '');
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function validateFullName(value) {
  const fullName = asString(value).trim().replace(/\s+/g, ' ');

  if (!fullName) throw new AppError('Full name is required', 400);
  if (fullName.length > FULL_NAME_MAX_LENGTH) {
    throw new AppError(`Full name must be ${FULL_NAME_MAX_LENGTH} characters or fewer`, 400);
  }

  return fullName;
}

function validateEmail(value) {
  const email = asString(value).trim().toLowerCase();

  if (!email) throw new AppError('Email is required', 400);
  if (email.length > EMAIL_MAX_LENGTH) {
    throw new AppError(`Email must be ${EMAIL_MAX_LENGTH} characters or fewer`, 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    throw new AppError('Enter a valid email address', 400);
  }

  return email;
}

function validateStudentId(value) {
  if (value === null) return null;
  if (typeof value !== 'string') throw new AppError('Student ID must be text', 400);

  const studentId = value.trim();
  if (!studentId) return null;
  if (studentId.length > STUDENT_ID_MAX_LENGTH) {
    throw new AppError(
      `Student ID must be ${STUDENT_ID_MAX_LENGTH} characters or fewer`,
      400
    );
  }

  return studentId;
}

function validateAvatarUrl(value) {
  if (value === null) return null;
  if (typeof value !== 'string') throw new AppError('Avatar URL must be text', 400);

  const avatarUrl = value.trim();
  if (!avatarUrl) return null;
  if (avatarUrl.length > AVATAR_URL_MAX_LENGTH) {
    throw new AppError(
      `Avatar URL must be ${AVATAR_URL_MAX_LENGTH} characters or fewer`,
      400
    );
  }

  return avatarUrl;
}

export function validateProfileUpdateInput(body) {
  const input = asObject(body);
  const updates = {};
  let hasField = false;

  if (hasOwn(input, 'fullName')) {
    updates.fullName = validateFullName(input.fullName);
    hasField = true;
  }

  if (hasOwn(input, 'email')) {
    updates.email = validateEmail(input.email);
    hasField = true;
  }

  if (hasOwn(input, 'studentId')) {
    updates.studentId = validateStudentId(input.studentId);
    hasField = true;
  }

  if (hasOwn(input, 'avatarUrl')) {
    updates.avatarUrl = validateAvatarUrl(input.avatarUrl);
    hasField = true;
  }

  if (!hasField) {
    throw new AppError('At least one profile field is required', 400);
  }

  return updates;
}

export function validateChangePasswordInput(body) {
  const input = asObject(body);
  const currentPassword = asString(input.currentPassword);
  const newPassword = asString(input.newPassword);

  if (!currentPassword) throw new AppError('Current password is required', 400);
  if (!newPassword.trim()) throw new AppError('New password is required', 400);
  if (newPassword.length < PASSWORD_MIN_LENGTH) {
    throw new AppError(`New password must be at least ${PASSWORD_MIN_LENGTH} characters`, 400);
  }
  if (newPassword.length > PASSWORD_MAX_LENGTH) {
    throw new AppError(`New password must be ${PASSWORD_MAX_LENGTH} characters or fewer`, 400);
  }
  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from current password', 400);
  }

  return { currentPassword, newPassword };
}
