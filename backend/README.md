# CampusFlow Backend

REST API for the CampusFlow mobile application. Authentication endpoints and the
MySQL data layer are implemented. Task and profile endpoints are still
placeholders for the next backend stages, and the frontend still runs on local
demo data until API integration is done.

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
│   ├── controllers/    # authController.js; task/profile placeholders
│   ├── middleware/     # authMiddleware.js (JWT), errorMiddleware.js
│   ├── models/         # User.js (implemented); Task.js placeholder
│   ├── routes/         # authRoutes.js; task/profile routers (empty)
│   ├── services/       # authService.js; task/profile placeholders
│   ├── validators/     # authValidator.js; task/profile placeholders
│   ├── utils/          # AppError.js, token.js
│   ├── app.js          # Express app, /api/health, route mounting
│   └── server.js       # checks DB connection, starts HTTP listener
├── tests/              # app smoke, auth integration, validator unit tests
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

| Method | Path             | Auth   | Description                                      |
| ------ | ---------------- | ------ | ------------------------------------------------ |
| GET    | `/health`        | Public | Confirms the API is running and MySQL responds.  |
| POST   | `/auth/register` | Public | Creates an account and returns a user + JWT.     |
| POST   | `/auth/login`    | Public | Verifies credentials and returns a user + JWT.   |
| GET    | `/auth/me`       | Bearer | Returns the authenticated user's profile.        |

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
input handling, JWT protection, and validator unit tests. Latest run: **9/9
passing**.

## Status

- Delivered: database pool, `/api/health`, auth register/login/me, bcrypt
  hashing, JWT middleware and token verification, auth validators, tests.
- Planned: task CRUD endpoints scoped to the signed-in user, profile and
  password endpoints, avatar handling, frontend API integration.
- The frontend still uses local demo data until the integration stages are done.

## Security notes

- Passwords are stored only as bcrypt hashes and are never returned by the API.
- `JWT_SECRET` is read from `backend/.env`; API tokens expire according to
  `JWT_EXPIRES_IN` (default `1d`).
- This is a course prototype; production hardening (rate limiting, refresh
  tokens, HTTPS, stricter CORS) is out of scope.
