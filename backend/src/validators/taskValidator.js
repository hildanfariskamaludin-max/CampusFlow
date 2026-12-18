import AppError from '../utils/AppError.js';

export const TASK_STATUSES = ['active', 'finished'];
export const REMINDER_OPTIONS = ['none', 'deadline', 'hour', 'day', 'twoDays', 'threeDays'];
export const DEFAULT_REMINDER = 'threeDays';

const SUBJECT_MAX_LENGTH = 160;
const NOTES_MAX_LENGTH = 5000;

const asObject = (value) => (value && typeof value === 'object' ? value : {});
const asString = (value) => (typeof value === 'string' ? value : '');
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

export function parseTaskId(rawId) {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const text = String(value ?? '').trim();

  if (!/^[1-9]\d*$/.test(text)) {
    throw new AppError('Invalid task ID', 400);
  }

  const id = Number(text);
  if (!Number.isSafeInteger(id)) {
    throw new AppError('Invalid task ID', 400);
  }

  return id;
}

export function validateListStatus(rawStatus) {
  if (rawStatus === undefined) return null;

  const value = Array.isArray(rawStatus) ? rawStatus[0] : rawStatus;
  if (typeof value !== 'string' || !TASK_STATUSES.includes(value)) {
    throw new AppError('Status filter must be active or finished', 400);
  }

  return value;
}

function validateSubject(value) {
  const subject = asString(value).trim();

  if (!subject) throw new AppError('Subject is required', 400);
  if (subject.length > SUBJECT_MAX_LENGTH) {
    throw new AppError(`Subject must be ${SUBJECT_MAX_LENGTH} characters or fewer`, 400);
  }

  return subject;
}

function validateDate(value) {
  const date = asString(value).trim();

  if (!date) throw new AppError('Date is required', 400);

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new AppError('Date must use YYYY-MM-DD format', 400);

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1000 || month < 1 || month > 12 || day < 1) {
    throw new AppError('Date is not valid', 400);
  }

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) {
    throw new AppError('Date is not valid', 400);
  }

  return date;
}

function validateTime(value) {
  const time = asString(value).trim();

  if (!time) throw new AppError('Time is required', 400);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new AppError('Time must use HH:mm format (24-hour)', 400);
  }

  return time;
}

function validateNotes(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') throw new AppError('Notes must be text', 400);

  const notes = value.trim();
  if (notes.length > NOTES_MAX_LENGTH) {
    throw new AppError(`Notes must be ${NOTES_MAX_LENGTH} characters or fewer`, 400);
  }

  return notes;
}

function validateReminder(value, useDefault) {
  if (value === undefined || value === null || value === '') {
    if (useDefault) return DEFAULT_REMINDER;
    throw new AppError(`Reminder must be one of: ${REMINDER_OPTIONS.join(', ')}`, 400);
  }

  if (typeof value !== 'string' || !REMINDER_OPTIONS.includes(value)) {
    throw new AppError(`Reminder must be one of: ${REMINDER_OPTIONS.join(', ')}`, 400);
  }

  return value;
}

export function validateCreateTaskInput(body) {
  const input = asObject(body);

  return {
    subject: validateSubject(input.subject),
    date: validateDate(input.date),
    time: validateTime(input.time),
    notes: validateNotes(input.notes),
    reminder: validateReminder(input.reminder, true),
  };
}

export function validateUpdateTaskInput(body) {
  const input = asObject(body);
  const updates = {};
  let hasEditableField = false;

  if (hasOwn(input, 'subject')) {
    updates.subject = validateSubject(input.subject);
    hasEditableField = true;
  }

  if (hasOwn(input, 'date')) {
    updates.date = validateDate(input.date);
    hasEditableField = true;
  }

  if (hasOwn(input, 'time')) {
    updates.time = validateTime(input.time);
    hasEditableField = true;
  }

  if (hasOwn(input, 'notes')) {
    updates.notes = validateNotes(input.notes);
    hasEditableField = true;
  }

  if (hasOwn(input, 'reminder')) {
    updates.reminder = validateReminder(input.reminder, false);
    hasEditableField = true;
  }

  if (!hasEditableField) {
    throw new AppError('At least one editable field is required', 400);
  }

  return updates;
}
