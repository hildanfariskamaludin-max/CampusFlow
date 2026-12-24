-- Migration 004: add_task_attachment
-- Requires 001_create_users.sql and 002_create_tasks.sql.
-- Adds the attachment URL column used by the task multimedia upload endpoint.
-- Run from the repository root:
--   mysql -u root -p < database/migrations/004_add_task_attachment.sql

USE campusflow;

SET @attachment_column_exists = (
  SELECT COUNT(*)
    FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE()
     AND TABLE_NAME = 'tasks'
     AND COLUMN_NAME = 'attachment_url'
);

SET @attachment_migration_sql = IF(
  @attachment_column_exists = 0,
  'ALTER TABLE tasks ADD COLUMN attachment_url VARCHAR(500) NULL AFTER reminder',
  'SELECT 1'
);

PREPARE attachment_migration_stmt FROM @attachment_migration_sql;
EXECUTE attachment_migration_stmt;
DEALLOCATE PREPARE attachment_migration_stmt;
