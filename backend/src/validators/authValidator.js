import AppError from '../utils/AppError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GMAIL_PATTERN = /^[a-z0-9._%+-]+@gmail\.com$/i;

const asString = (value) => (typeof value === 'string' ? value : '');
const asObject = (value) => (value && typeof value === 'object' ? value : {});

export function validateRegisterInput(body) {
  const input = asObject(body);
  const fullName = asString(input.fullName ?? input.name)
    .trim()
    .replace(/\s+/g, ' ');
  const email = asString(input.email).trim().toLowerCase();
  const password = asString(input.password);

  if (!fullName) throw new AppError('Full name is required', 400);
  if (fullName.length > 120) {
    throw new AppError('Full name must be 120 characters or fewer', 400);
  }
  if (!email) throw new AppError('Gmail address is required', 400);
  if (!GMAIL_PATTERN.test(email)) {
    throw new AppError('Use a Gmail address (@gmail.com)', 400);
  }
  if (!password.trim()) throw new AppError('Password is required', 400);
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }
  if (password.length > 72) {
    throw new AppError('Password must be 72 characters or fewer', 400);
  }

  return { fullName, email, password };
}

export function validateLoginInput(body) {
  const input = asObject(body);
  const email = asString(input.email).trim().toLowerCase();
  const password = asString(input.password);

  if (!email) throw new AppError('Email is required', 400);
  if (!EMAIL_PATTERN.test(email)) {
    throw new AppError('Enter a valid email address', 400);
  }
  if (!password) throw new AppError('Password is required', 400);

  return { email, password };
}
