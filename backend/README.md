# CampusFlow Backend

REST API for the CampusFlow mobile application. This directory currently contains
**project scaffolding only** - no endpoints, controllers, or database queries are
implemented yet.

## Stack

- Node.js (>= 18)
- Express.js 5
- JavaScript (ES modules)
- MySQL (via `mysql2`)
- REST API

## Structure

```
backend/
├── src/
│   ├── config/         # environment.js, database.js
│   ├── controllers/    # request handlers (placeholders)
│   ├── middleware/     # authMiddleware.js, errorMiddleware.js
│   ├── models/         # User.js, Task.js (placeholders)
│   ├── routes/         # authRoutes.js, taskRoutes.js, profileRoutes.js
│   ├── services/       # business logic (placeholders)
│   ├── validators/     # input validation (placeholders)
│   ├── utils/          # shared helpers
│   ├── app.js          # Express app configuration
│   └── server.js       # HTTP server entry point
├── tests/              # smoke tests
├── .env.example
└── package.json
```

## Setup

```bash
cd backend
npm install
copy .env.example .env   # Windows
# cp .env.example .env   # macOS / Linux
npm run dev
```

## Scripts

| Command        | Description                              |
| -------------- | ---------------------------------------- |
| `npm start`    | Start the API with Node.js               |
| `npm run dev`  | Start the API with nodemon (auto-reload) |
| `npm test`     | Run tests with the Node.js test runner   |

## Status

Only the Express application shell is wired up. `src/app.js` mounts three empty
route modules, so every request currently returns the generic 404 JSON response.
No database connection is made at startup.
