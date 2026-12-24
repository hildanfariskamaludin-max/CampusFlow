# CampusFlow Backend

REST API for the CampusFlow mobile application. Authentication, task, profile,
and authenticated task-attachment endpoints plus the MySQL data layer are
implemented. The Expo frontend calls the account, task, and profile endpoints;
the task-attachment upload/download endpoints are backend-ready for the Tugas 2
multimedia requirement and are not wired into the mobile UI yet. The mobile app
keeps its session, device-local avatar, and local reminder ids on the device;
`avatarUrl` is supported by the API but not sent by the app (avatars follow the
approved device-local approach).

## Stack

- Node.js (>= 18)
- Express.js 5
- JavaScript (ES modules)
- MySQL 8 via `mysql2`
- `bcryptjs` for password hashing and `jsonwebtoken` for JWT auth
- `multer` for validated task attachment uploads
- `dotenv` and `cors`

## Structure

```
backend/
├── src/
│   ├── config/         # environment.js, database.js (lazy MySQL pool)
│   ├── controllers/    # authController.js, taskController.js, profileController.js
│   ├── middleware/     # authMiddleware.js (JWT), uploadMiddleware.js, errorMiddleware.js
│   ├── models/         # User.js, Task.js (implemented)
│   ├── routes/         # authRoutes.js, taskRoutes.js, profileRoutes.js
│   ├── services/       # authService.js, taskService.js, attachmentStorage.js, profileService.js
│   ├── validators/     # authValidator.js, taskValidator.js, profileValidator.js
│   ├── utils/          # AppError.js, token.js
│   ├── app.js          # Express app, /api/health, route mounting
│   └── server.js       # checks DB connection, starts HTTP listener
├── tests/              # smoke, auth/task/profile/attachment integration, validator units
├── uploads/            # runtime task attachments (ignored by git; auto-created)
├── .env.example
└── package.json
```

## Setup

1. Start MySQL 8 locally (for example through Laragon).

2. Create the database and tables from the repository root:

   ```bash
   mysql -u root -p < database/migrations/001_create_users.sql
   mysql -u root -p < database/migrations/002_create_tasks.sql
   mysql -u root -p < database/migrations/003_create_notifications.sql
   mysql -u root -p < database/migrations/004_add_task_attachment.sql
   ```

   Or run the consolidated reference file:

   ```bash
   mysql -u root -p < database/schema/schema.sql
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
   random `JWT_SECRET`. Never commit `.env`. Optional upload settings:
   `UPLOAD_DIR` (default `uploads`, relative to `backend/`) and
   `UPLOAD_MAX_FILE_SIZE_MB` (default `2`).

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
| POST   | `/auth/logout`      | Bearer | Revokes the active token so subsequent requests fail (`401`). |
| GET    | `/auth/me`          | Bearer | Returns the authenticated user.                            |
| GET    | `/tasks`            | Bearer | Lists the signed-in user's tasks; optional `?status=` filter. |
| POST   | `/tasks`            | Bearer | Creates an active task for the signed-in user.             |
| GET    | `/tasks/:id`        | Bearer | Returns one task owned by the signed-in user.              |
| PATCH  | `/tasks/:id`        | Bearer | Updates editable fields of an active owned task.           |
| PATCH  | `/tasks/:id/finish` | Bearer | Marks an owned task as finished (idempotent).              |
| DELETE | `/tasks/:id`        | Bearer | Deletes a finished owned task.                             |
| POST   | `/tasks/:id/attachment` | Bearer | Uploads or replaces an owned active task's image attachment. |
| GET    | `/tasks/:id/attachment` | Bearer | Streams the owned task's image attachment. |
| GET    | `/profile`          | Bearer | Returns the authenticated user's profile.                  |
| PATCH  | `/profile`          | Bearer | Updates the authenticated user's profile fields.           |
| PATCH  | `/profile/password` | Bearer | Verifies the current password and sets a new one.          |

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
      "attachmentUrl": null,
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

#### POST `/api/tasks/:id/attachment`

Multipart upload for an owned **active** task using the `attachment` field.
Allowed formats are JPEG, PNG, and WebP, with a maximum size of 2 MB by default
(configurable through `UPLOAD_MAX_FILE_SIZE_MB`). Validation checks the declared
MIME type and the file signature bytes; files are stored under
`backend/uploads/tasks/` with generated task-scoped names, never under the
client-provided filename. Uploading again replaces the previous attachment.

Response `200` returns `data.task` with
`"attachmentUrl": "/api/tasks/<id>/attachment"`. Errors: `400` missing/invalid
image, `409` finished task cannot be edited, `413` file too large, `404`
missing or foreign task.

#### GET `/api/tasks/:id/attachment`

Requires the owner's Bearer token and streams the stored image with its
`Content-Type` (`image/jpeg`, `image/png`, or `image/webp`) and
`Cache-Control: private, no-store`. It is not served as a public static file, so
another account receives `404` and cannot read the attachment. Tasks without an
attachment also return `404` with `"Task attachment not found"`. Deleting a task
removes its stored attachment file.

#### PATCH `/api/tasks/:id/finish`

Marks an owned task as `finished`. Calling it again for an already finished task
returns the task unchanged (`200`), so retries are safe. Response: `data.task`.

#### DELETE `/api/tasks/:id`

Deletes an owned task only when its status is `finished`. Deleting an active task
returns `409` with `"Only finished tasks can be deleted"`. Response `200`:
`{ "success": true, "message": "Task deleted successfully" }`.

Malformed task ids return `400`; missing or foreign tasks return `404`.

### Profile API

All profile routes require `Authorization: Bearer <token>` and operate on the
authenticated user only. `GET /api/profile` and `PATCH /api/profile` return the
same user shape as the auth endpoints under `data.user`.

#### PATCH `/api/profile`

Partial update; send at least one of these fields:

```json
{
  "fullName": "Aulia Rahma",
  "email": "aulia@gmail.com",
  "studentId": "2026101001",
  "avatarUrl": "https://example.com/avatar.png"
}
```

Rules:

- `fullName` trimmed and whitespace-collapsed, required when sent, max 120
  characters.
- `email` trimmed, lowercased, valid email format, max 160 characters, unique
  across users (`409` when taken).
- `studentId` trimmed, max 30 characters, unique when not empty (`409` when
  taken); send `null` or `""` to clear it.
- `avatarUrl` trimmed, max 500 characters; send `null` or `""` to clear it. The
  API stores the string; how the mobile app captures/uploads avatars is decided
  during frontend integration.
- Empty body or no recognised profile field returns `400`.

#### PATCH `/api/profile/password`

Body:

```json
{
  "currentPassword": "secret123",
  "newPassword": "newsecret123"
}
```

- Current password is verified with bcrypt; a wrong current password returns
  `400` with `"Current password is incorrect"` (deliberately not `401` so the app
  does not treat it as an expired session).
- New password is 6-72 characters and must differ from the current password.
- Success returns `200` with `{ "success": true, "message": "Password updated successfully" }`.
  Existing valid JWTs stay valid until they expire.

## Error format

```json
{ "success": false, "message": "Human-readable explanation" }
```

Status codes: `400` validation, `401` authentication, `404` unknown route or
missing/foreign resource, `409` duplicate data or task-state conflict, `413`
attachment too large, `500` unexpected server error. In production mode `500`
messages are hidden.

## Tests

```bash
npm test
```

Requires MySQL running and `backend/.env` configured. The suite covers the app
smoke test, health check, register/login/me/logout integration, duplicate and
invalid input handling, JWT protection, auth validator units, task CRUD, status
filter, finish/delete business rules, per-user ownership isolation, task
attachment upload/download/validation/replacement/cleanup, profile read/update,
profile uniqueness validation, and password change. Latest run: **26/26
passing**.

## Status

- Delivered: database pool, `/api/health`, auth register/login/me, bcrypt
  hashing, JWT middleware and token verification, logout token revocation, task
  CRUD scoped to the signed-in user, finish/delete business rules, authenticated
  task attachment upload/download with type and size validation, profile
  read/update, password change, validators, and 26 passing tests.
- Frontend integration is complete for `/api/auth`, `/api/tasks`, and
  `/api/profile` with Bearer JWT. Task attachment endpoints are available for
  the backend multimedia requirement but are not connected to a mobile UI yet.
  Session/token, local avatar, and reminder ids are device-side concerns; MySQL
  stores user, task, profile, and attachment URL fields.
- Remaining project work is manual Android/Expo Go verification, refreshed
  screenshots, the final report/proposal PDF, and an optional APK build.

## Security notes

- Passwords are stored only as bcrypt hashes and are never returned by the API.
- `JWT_SECRET` is read from `backend/.env`; API tokens expire according to
  `JWT_EXPIRES_IN` (default `1d`). `POST /api/auth/logout` revokes supplied
  token in the running backend process.
- Task attachments are owner-scoped, validated by MIME type and signature bytes,
  size-limited by Multer, stored outside static hosting, and removed when the
  task is deleted.
- This is a course prototype; production hardening (rate limiting, refresh
  tokens, HTTPS, stricter CORS) is out of scope.
