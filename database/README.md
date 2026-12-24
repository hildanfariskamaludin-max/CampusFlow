# CampusFlow Database

MySQL 8 schema for CampusFlow. The migrations and consolidated schema are
executable SQL. The `campusflow` database, `users`, `tasks`, and `notifications`
tables plus the task attachment column have been applied locally during the
backend database stage.

> Local credentials live in `backend/.env` and are not committed. Seed data is
> intentionally empty.

## Structure

```
database/
├── migrations/
│   ├── 001_create_users.sql
│   ├── 002_create_tasks.sql
│   ├── 003_create_notifications.sql
│   └── 004_add_task_attachment.sql
├── seeds/
│   └── seed.sql
├── schema/
│   └── schema.sql
└── README.md
```

## Tables

### `users`

| Column       | Type             | Notes                                              |
| ------------ | ---------------- | -------------------------------------------------- |
| `id`         | BIGINT UNSIGNED  | Primary key, auto increment                        |
| `full_name`  | VARCHAR(120)     | Not null                                           |
| `student_id` | VARCHAR(30)      | Nullable, unique; set during profile update        |
| `email`      | VARCHAR(160)     | Not null, unique, used for login                   |
| `password`   | VARCHAR(255)     | Not null, bcrypt hash                              |
| `avatar_url` | VARCHAR(500)     | Nullable, reserved for the profile stage           |
| `created_at` | TIMESTAMP        | Defaults to current timestamp                      |
| `updated_at` | TIMESTAMP        | Auto-updates on change                             |

### `tasks`

| Column       | Type                                                                | Notes                                      |
| ------------ | ------------------------------------------------------------------- | ------------------------------------------ |
| `id`         | BIGINT UNSIGNED                                                     | Primary key, auto increment                |
| `user_id`    | BIGINT UNSIGNED                                                     | Not null, FK -> `users.id`                 |
| `subject`    | VARCHAR(160)                                                        | Not null                                   |
| `date`       | DATE                                                                | Not null                                   |
| `time`       | TIME                                                                | Not null                                   |
| `notes`      | TEXT                                                                | Nullable                                   |
| `status`     | ENUM('active', 'finished')                                          | Not null, default `active`                 |
| `reminder`   | ENUM('none', 'deadline', 'hour', 'day', 'twoDays', 'threeDays')      | Not null, default `threeDays`              |
| `attachment_url` | VARCHAR(500)                                                   | Nullable, authenticated API path to task attachment |
| `created_at` | TIMESTAMP                                                           | Defaults to current timestamp              |
| `updated_at` | TIMESTAMP                                                           | Auto-updates on change                     |

Indexes: `idx_tasks_user_status (user_id, status)` and
`idx_tasks_user_date (user_id, date)`. The foreign key cascades on delete and
update.

### `notifications`

| Column            | Type                                                                 | Notes                                      |
| ----------------- | -------------------------------------------------------------------- | ------------------------------------------ |
| `id`              | BIGINT UNSIGNED                                                      | Primary key, auto increment                |
| `task_id`         | BIGINT UNSIGNED                                                      | Not null, FK -> `tasks.id`                 |
| `user_id`         | BIGINT UNSIGNED                                                      | Not null, FK -> `users.id`                 |
| `reminder_option` | ENUM('none', 'deadline', 'hour', 'day', 'twoDays', 'threeDays')       | Not null, selected reminder                |
| `scheduled_at`    | DATETIME                                                             | Not null, planned notification time        |
| `status`          | ENUM('scheduled', 'sent', 'cancelled')                               | Not null, default `scheduled`              |
| `created_at`      | TIMESTAMP                                                            | Defaults to current timestamp              |
| `updated_at`      | TIMESTAMP                                                            | Auto-updates on change                     |

Indexes: `idx_notifications_user_status (user_id, status)`,
`idx_notifications_task (task_id)`, and
`idx_notifications_scheduled_at (scheduled_at)`. Both foreign keys cascade on
delete and update.

The table stores reminder schedule metadata for the task reminder feature;
local notification delivery itself remains handled on the device.

## Relationship

```
users (1) ───< tasks (many)
users (1) ───< notifications (many)
tasks (1) ───< notifications (many)
```

Every task belongs to exactly one user, and every notification record belongs to
one user and one task. The task API scopes every query to the authenticated
user, so a user cannot see or manage another user's tasks.

## Setup

From the repository root, with MySQL running:

```bash
mysql -u root -p < database/migrations/001_create_users.sql
mysql -u root -p < database/migrations/002_create_tasks.sql
mysql -u root -p < database/migrations/003_create_notifications.sql
mysql -u root -p < database/migrations/004_add_task_attachment.sql
```

Or apply the consolidated schema in one command:

```bash
mysql -u root -p < database/schema/schema.sql
```

Migration 001 creates the `campusflow` database if needed and installs the
`users` table; migration 002 installs `tasks`; migration 003 installs
`notifications`; migration 004 adds `tasks.attachment_url` for the authenticated
task attachment upload endpoint. The migration scripts are safe to re-run (004
checks `information_schema` before altering the table). Once a migration has
been applied to a shared environment, add a new migration instead of editing
it.

Uploaded task images are stored under `backend/uploads/tasks/` by default; that
directory is ignored by git and is not exposed as a public static folder.
Clients must read attachments through the authenticated task endpoint.

The backend connects as a MySQL user that has privileges on `campusflow.*`. See
[`../backend/README.md`](../backend/README.md) for the optional `CREATE USER`
and `GRANT` commands and the `.env` values.

## Seeds

`seeds/seed.sql` contains no rows by design. Accounts are created through
`POST /api/auth/register`; demo credentials are not committed.

## Notes

- `student_id` is nullable because registration only collects full name, Gmail,
  and password; it can be filled in by the profile update stage.
- `time` is required because the task form requires subject, date, and time.
- `reminder` includes the legacy `deadline` value for compatibility with tasks
  saved by older frontend builds; the current picker offers `none`, `threeDays`,
  `twoDays`, `day`, and `hour`.
- Local notification IDs (`reminderId` in the frontend) are device-specific and
  are not stored in MySQL. The `notifications` table is reserved for persisting
  reminder schedule metadata when notification synchronization is added.
