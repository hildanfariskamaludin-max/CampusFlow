import fs from 'node:fs/promises';
import path from 'node:path';

import environment from '../config/environment.js';
import AppError from '../utils/AppError.js';

const startsWith = (buffer, bytes) =>
  buffer.length >= bytes.length && bytes.every((byte, index) => buffer[index] === byte);

const ALLOWED_IMAGE_TYPES = [
  {
    mimeType: 'image/jpeg',
    storedExtension: '.jpg',
    matches: (buffer) => startsWith(buffer, [0xff, 0xd8, 0xff]),
  },
  {
    mimeType: 'image/png',
    storedExtension: '.png',
    matches: (buffer) =>
      startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  {
    mimeType: 'image/webp',
    storedExtension: '.webp',
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP',
  },
];

export const ALLOWED_IMAGE_MIME_TYPES = new Set(
  ALLOWED_IMAGE_TYPES.map((type) => type.mimeType)
);

function getTasksUploadDirectory() {
  return path.join(environment.uploads.directory, 'tasks');
}

function getStoredFilePath(taskId, extension) {
  return path.join(getTasksUploadDirectory(), `task-${taskId}${extension}`);
}

export function buildAttachmentUrl(taskId) {
  const prefix = environment.apiPrefix.replace(/\/$/, '');
  return `${prefix}/tasks/${taskId}/attachment`;
}

async function removeStoredFiles(taskId, { ignoreErrors = false } = {}) {
  const removals = ALLOWED_IMAGE_TYPES.map((type) =>
    fs.rm(getStoredFilePath(taskId, type.storedExtension), { force: true })
  );

  if (ignoreErrors) {
    await Promise.allSettled(removals);
    return;
  }

  await Promise.all(removals);
}

export async function removeTaskAttachmentFiles(taskId) {
  await removeStoredFiles(taskId);
}

export async function saveTaskAttachment(taskId, file) {
  if (!file?.buffer?.length) {
    throw new AppError('Attachment image is required', 400);
  }

  const imageType = ALLOWED_IMAGE_TYPES.find((type) => type.mimeType === file.mimetype);
  if (!imageType) {
    throw new AppError('Only JPEG, PNG, and WebP images are allowed', 400);
  }

  if (!imageType.matches(file.buffer)) {
    throw new AppError('File content must be a valid JPEG, PNG, or WebP image', 400);
  }

  await fs.mkdir(getTasksUploadDirectory(), { recursive: true });
  await removeStoredFiles(taskId);
  await fs.writeFile(getStoredFilePath(taskId, imageType.storedExtension), file.buffer);

  return buildAttachmentUrl(taskId);
}

export async function findTaskAttachment(taskId) {
  for (const imageType of ALLOWED_IMAGE_TYPES) {
    const filePath = getStoredFilePath(taskId, imageType.storedExtension);

    try {
      const stats = await fs.stat(filePath);
      if (stats.isFile()) {
        return {
          path: filePath,
          mimeType: imageType.mimeType,
          filename: path.basename(filePath),
        };
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  return null;
}

export default {
  ALLOWED_IMAGE_MIME_TYPES,
  buildAttachmentUrl,
  saveTaskAttachment,
  findTaskAttachment,
  removeTaskAttachmentFiles,
};
