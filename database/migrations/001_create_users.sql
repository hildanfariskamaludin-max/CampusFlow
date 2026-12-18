-- Migration 001: create_users
-- Creates the campusflow database (if needed) and the users table.
-- Run from the repository root:
--   mysql -u root -p < database/migrations/001_create_users.sql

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
