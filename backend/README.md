# CampusFlow Backend

REST API for the CampusFlow mobile application. Authentication and task
endpoints plus the MySQL data layer are implemented. Profile and password
endpoints are still placeholders for the next backend stage, and the frontend
still runs on local demo data until API integration is done.

## Stack

- Node.js (>= 18)
- Express.js 5
- JavaScript (ES modules)
- MySQL 8 via `mysql2`
- `bcryptjs` for password hashing and `jsonwebtoken` for JWT auth
- `dotenv` and `cors`

## Structure

```
backend/
├── src/
│   ├── config/         # environment.js, database.js (lazy MySQL pool)
│   ├── controllers/    # authController.js, taskController.js; profile placeholders
│   ├── middleware/     # authMiddleware.js (JWT), errorMiddleware.js
│   ├── models/         # User.js, Task.js (implemented); profile handled via User
│   ├── routes/         # authRoutes.js, taskRoutes.js; profile router (empty)
│   ├── services/       # authService.js, taskService.js; profile placeholders
│   ├── validators/     # authValidator.js, taskValidator.js; profile placeholders
│   ├── utils/          # AppError.js, token.js
│   ├── app.js          # Express app, /api/health, route mounting
│   └── server.js       # checks DB connection, starts HTTP listener
├── tests/              # smoke, auth + task integration, validator unit tests
├── .env.example
└── package.json
```

## Setup

1. Start MySQL 8 locally (for example through Laragon).

2. Create the database and tables from the repository root:

   ```bash
   mysql -u root -p < database/migrations/001_create_users.sql
   mysql -u root -p < database/migrations/002_create_tasks.sql
   ```

   Or run the consolidated reference file:

   ```bash
   mysql -u root -p < database/schema/campusflow_schema.sql
   ```

3. Optional: create a dedicated local database user instead of using `root`:

   ```sql
   CREATE USER 'campusflow'@'localhost' IDENTIFIED BY 'your_password';
   CREATE USER 'campusflow'@'127.0.0.1' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON campusflow.* TO 'campusflow'@'localhost';
   GRANT ALL PRIVILEGES ON campusflow.* TO 'campusflow'@'127.0.0.1';
   FLUSH PRIVILEGES;
   ```

4. Configure the environment file:

   ```bash
   cd backend
   npm install
   copy .env.example .env    # Windows
   # cp .env.example .env    # macOS / Linux
   ```

   Fill in `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and a long
   random `JWT_SECRET`. Never commit `.env`.

5. Start the server:

   ```bash
   npm run dev    # nodemon
   # or
   npm start
   ```

   The API listens on `http://localhost:5000` and verifies the MySQL connection
   before accepting requests.

## Endpoints

Base prefix: `/api`

| Method | Path                | Auth   | Description                                                |
| ------ | ------------------- | ------ | ---------------------------------------------------------- |
| GET    | `/health`           | Public | Confirms the API is running and MySQL responds.            |
| POST   | `/auth/register`    | Public | Creates an account and returns a user + JWT.               |
| POST   | `/auth/login`       | Public | Verifies credentials and returns a user + JWT.             |
| GET    | `/auth/me`          | Bearer | Returns the authenticated user.                            |
| GET    | `/tasks`            | Bearer | Lists the signed-in user's tasks; optional `?status=` filter. |
| POST   | `/tasks`            | Bearer | Creates an active task for the signed-in user.             |
| GET    | `/tasks/:id`        | Bearer | Returns one task owned by the signed-in user.              |
| PATCH  | `/tasks/:id`        | Bearer | Updates editable fields of an active owned task.           |
| PATCH  | `/tasks/:id/finish` | Bearer | Marks an owned task as finished (idempotent).              |
| DELETE | `/tasks/:id`        | Bearer | Deletes a finished owned task.                             |

### POST `/api/auth/register`

Body:

```json
{
  "fullName": "Aulia Rahma",
  "email": "aulia@gmail.com",
  "password": "secret123"
}
```

Rules: `fullName` is required (max 120 characters), `email` must be a Gmail
address (`@gmail.com`) to match the frontend registration form, and `password`
must be 6-72 characters. Student ID is optional and stays `null` until the
profile stage.

Response `201`:

```json
{
  "success": true,
  "message": "Account registered successfully",
  "data": {
    "user": {
      "id": "1",
      "fullName": "Aulia Rahma",
      "email": "aulia@gmail.com",
      "studentId": null,
      "avatarUrl": null,
      "createdAt": "2026-12-18 14:20:00",
      "updatedAt": "2026-12-18 14:20:00"
    },
    "token": "<jwt>"
  }
}
```

Errors: `400` validation, `409` email already registered.

### POST `/api/auth/login`

Body: `{ "email": "aulia@gmail.com", "password": "secret123" }`

Response `200` has the same `data.user` + `data.token` shape as register.
Unknown email and wrong password both return `401` with
`"Invalid email or password"` so the API does not reveal which one failed.

### GET `/api/auth/me`

Header: `Authorization: Bearer <token>`

Response `200`:

```json
{
  "success": true,
  "message": "Authenticated user retrieved",
  "data": { "user": { "id": "1", "fullName": "Aulia Rahma", "email": "aulia@gmail.com" } }
}
```

Missing, invalid, or expired tokens return `401`.

### GET `/api/health`

Response `200`:

```json
{
  "success": true,
  "message": "CampusFlow API is running",
  "data": { "database": "connected" }
}
```

If MySQL is unreachable the route fails with the standard error response.

### Tasks API

Every task route requires `Authorization: Bearer <token>`. Queries are scoped to
the authenticated user's `user_id`, so another user's task returns `404` instead
of revealing that it exists.

Task response shape:

```json
{
  "success": true,
  "data": {
    "task": {
      "id": "1",
      "subject": "Mobile Multi Platform",
      "date": "2026-12-25",
      "time": "09:30",
      "notes": "Bring the draft",
      "status": "active",
      "reminder": "twoDays",
      "createdAt": "2026-12-18 14:30:00",
      "updatedAt": "2026-12-18 14:30:00"
    }
  }
}
```

#### GET `/api/tasks`

Returns the signed-in user's tasks ordered by date, time, then id ascending.
Optional query: `?status=active` or `?status=finished`. Any other status value is
`400`. Response: `data.tasks` array.

#### POST `/api/tasks`

Body:

```json
{
  "subject": "Mobile Multi Platform",
  "date": "2026-12-25",
  "time": "09:30",
  "notes": "Bring the draft",
  "reminder": "twoDays"
}
```

Rules:

- `subject` required, trimmed, max 160 characters.
- `date` required, `YYYY-MM-DD`, must be a real calendar date.
- `time` required, `HH:mm` 24-hour format.
- `notes` optional text, max 5000 characters, defaults to `""`.
- `reminder` optional; one of `none`, `deadline`, `hour`, `day`, `twoDays`,
  `threeDays`; defaults to `threeDays`. `deadline` is kept for frontend
  compatibility with older saved tasks.
- New tasks always start with `status: "active"`.

Response: `201` with `data.task`.

#### PATCH `/api/tasks/:id`

Partial update for `subject`, `date`, `time`, `notes`, or `reminder`; omitted
fields keep their current values. At least one editable field is required.
Status changes are not accepted here; use the finish endpoint. Finished tasks
cannot be edited (`409`).

#### PATCH `/api/tasks/:id/finish`

Marks an owned task as `finished`. Calling it again for an already finished task
returns the task unchanged (`200`), so retries are safe. Response: `data.task`.

#### DELETE `/api/tasks/:id`

Deletes an owned task only when its status is `finished`. Deleting an active task
returns `409` with `"Only finished tasks can be deleted"`. Response `200`:
`{ "success": true, "message": "Task deleted successfully" }`.

Malformed task ids return `400`; missing or foreign tasks return `404`.

## Error format

```json
{ "success": false, "message": "Human-readable explanation" }
```

Status codes: `400` validation, `401` authentication, `404` unknown route,
`409` duplicate data, `500` unexpected server error. In production mode `500`
messages are hidden.

## Tests

```bash
npm test
```

Requires MySQL running and `backend/.env` configured. The suite covers the app
smoke test, health check, register/login/me integration, duplicate and invalid
input handling, JWT protection, auth validator units, task CRUD, status filter,
finish/delete business rules, and per-user ownership isolation. Latest run:
**16/16 passing**.

## Status

- Delivered: database pool, `/api/health`, auth register/login/me, bcrypt
  hashing, JWT middleware and token verification, task CRUD scoped to the
  signed-in user, finish/delete business rules, validators, and tests.
- Planned: profile and password endpoints, avatar handling, frontend API
  integration.
- The frontend still uses local demo data until the integration stages are done.

## Security notes

- Passwords are stored only as bcrypt hashes and are never returned by the API.
- `JWT_SECRET` is read from `backend/.env`; API tokens expire according to
  `JWT_EXPIRES_IN` (default `1d`).
- This is a course prototype; production hardening (rate limiting, refresh
  tokens, HTTPS, stricter CORS) is out of scope.
