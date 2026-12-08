# CampusFlow Database

MySQL database scripts for CampusFlow.

> **Status:** scaffolding only. No database has been created, no migration has been
> executed, and no records exist yet.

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

## Planned tables

### `users`

| Column       | Type           | Notes                          |
| ------------ | -------------- | ------------------------------ |
| `id`         | BIGINT UNSIGNED| Primary key, auto increment    |
| `full_name`  | VARCHAR(120)   | Not null                       |
| `student_id` | VARCHAR(30)    | Unique                         |
| `email`      | VARCHAR(160)   | Unique, used for login         |
| `password`   | VARCHAR(255)   | Hashed password                |
| `created_at` | TIMESTAMP      | Defaults to current timestamp  |
| `updated_at` | TIMESTAMP      | Updates automatically          |

### `tasks`

| Column       | Type            | Notes                             |
| ------------ | --------------- | --------------------------------- |
| `id`         | BIGINT UNSIGNED | Primary key, auto increment       |
| `user_id`    | BIGINT UNSIGNED | FK -> `users.id`, cascade delete  |
| `subject`    | VARCHAR(160)    | Not null                          |
| `date`       | DATE            | Not null                          |
| `time`       | TIME            | Nullable                          |
| `notes`      | TEXT            | Nullable                          |
| `created_at` | TIMESTAMP       | Defaults to current timestamp     |
| `updated_at` | TIMESTAMP       | Updates automatically             |

## Relationship

- One **user** can have many **tasks**.
- Each **task** belongs to exactly one **user** (`tasks.user_id` -> `users.id`).

## Naming conventions

- File names use sequential numeric prefixes (`001_`, `002_`, ...).
- Migrations are additive; existing migrations are never edited once applied.
- Seeds contain development data only and are never run in production.

## Status of the scripts

The `.sql` files currently contain comments describing the intended schema only.
Every executable statement in `schema/campusflow_schema.sql` is commented out on
purpose so that nothing can be run accidentally during project initialization.

Migrations will be executed in a later stage:

```bash
mysql -u <user> -p < database/migrations/001_create_users.sql
mysql -u <user> -p < database/migrations/002_create_tasks.sql
```
