# CampusFlow Database

MySQL 8 schema for CampusFlow. The migrations and consolidated schema are
executable SQL. The `campusflow` database, `users` table, and `tasks` table have
been applied locally during the backend database stage.

> Local credentials live in `backend/.env` and are not committed. Seed data is
> intentionally empty.

## Structure

```
database/
├── migrations/
│   ├── 001_create_users.sql
│   └── 002_create_tasks.sql
├── seeds/
│   └── seed.sql
├── schema/
│   └── campusflow_schema.sql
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
| `created_at` | TIMESTAMP                                                           | Defaults to current timestamp              |
| `updated_at` | TIMESTAMP                                                           | Auto-updates on change                     |

Indexes: `idx_tasks_user_status (user_id, status)` and
`idx_tasks_user_date (user_id, date)`. The foreign key cascades on delete and
update.

## Relationship

```
users (1) ───< tasks (many)
```

Every task belongs to exactly one user. The task API scopes every query to the
authenticated user, so a user cannot see or manage another user's tasks.

## Setup

From the repository root, with MySQL running:

```bash
mysql -u root -p < database/migrations/001_create_users.sql
mysql -u root -p < database/migrations/002_create_tasks.sql
```

Or apply the consolidated schema in one command:

```bash
mysql -u root -p < database/schema/campusflow_schema.sql
```

Migration 001 creates the `campusflow` database if needed and installs the
`users` table; migration 002 installs `tasks`. Statements use
`CREATE ... IF NOT EXISTS`, so re-running them is safe. Once a migration has been
applied to a shared environment, add a new migration instead of editing it.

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
  are not stored in MySQL.
