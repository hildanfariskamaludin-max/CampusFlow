-- Migration 002: create_tasks
-- Requires 001_create_users.sql.
-- Run from the repository root:
--   mysql -u root -p < database/migrations/002_create_tasks.sql

USE campusflow;

CREATE TABLE IF NOT EXISTS tasks (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     BIGINT UNSIGNED NOT NULL,
  subject     VARCHAR(160)    NOT NULL,
  date        DATE            NOT NULL,
  time        TIME            NOT NULL,
  notes       TEXT            NULL,
  status      ENUM('active', 'finished') NOT NULL DEFAULT 'active',
  reminder    ENUM('none', 'deadline', 'hour', 'day', 'twoDays', 'threeDays')
                              NOT NULL DEFAULT 'threeDays',
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_tasks_user_status (user_id, status),
  KEY idx_tasks_user_date (user_id, date),
  CONSTRAINT fk_tasks_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
