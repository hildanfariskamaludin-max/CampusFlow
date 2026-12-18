/**
 * Small, dependency-free validation helpers shared by the auth and profile forms.
 */

export const isRequired = (value: string): boolean =>
  typeof value === 'string' && value.trim().length > 0;

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());

/** Registration uses a Gmail account instead of a student ID (NIM). */
export const isGmailAddress = (value: string): boolean =>
  /^[a-z0-9._%+-]+@gmail\.com$/i.test(String(value || '').trim());

export const hasMinLength = (value: string, length: number): boolean =>
  String(value || '').trim().length >= length;

export const isWithinMaxLength = (value: string, maxLength: number): boolean =>
  String(value || '').length <= maxLength;

export const getInitials = (name: string): string => {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return 'CF';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

export const createId = (): string =>
  `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
