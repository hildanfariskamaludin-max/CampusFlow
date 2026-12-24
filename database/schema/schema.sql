-- CampusFlow consolidated database schema.
-- Executable reference; matches migrations 001, 002, 003, and 004.
-- Run from the repository root:
--   mysql -u root -p < database/schema/schema.sql

CREATE DATABASE IF NOT EXISTS campusflow
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campusflow;

CREATE TABLE IF NOT EXISTS users (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name   VARCHAR(120)    NOT NULL,
  student_id  VARCHAR(30)     NULL,
  email       VARCHAR(160)    NOT NULL,
  password    VARCHAR(255)    NOT NULL,
  avatar_url  VARCHAR(500)    NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_student_id (student_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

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
  attachment_url VARCHAR(500) NULL,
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
