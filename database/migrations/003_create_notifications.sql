-- Migration 003: create_notifications
-- Requires 001_create_users.sql and 002_create_tasks.sql.
-- Run from the repository root:
--   mysql -u root -p < database/migrations/003_create_notifications.sql

USE campusflow;

CREATE TABLE IF NOT EXISTS notifications (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  task_id         BIGINT UNSIGNED NOT NULL,
  user_id         BIGINT UNSIGNED NOT NULL,
  reminder_option ENUM('none', 'deadline', 'hour', 'day', 'twoDays', 'threeDays')
                                  NOT NULL,
  scheduled_at    DATETIME        NOT NULL,
  status          ENUM('scheduled', 'sent', 'cancelled') NOT NULL DEFAULT 'scheduled',
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                  ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notifications_user_status (user_id, status),
  KEY idx_notifications_task (task_id),
  KEY idx_notifications_scheduled_at (scheduled_at),
  CONSTRAINT fk_notifications_task
    FOREIGN KEY (task_id) REFERENCES tasks (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
