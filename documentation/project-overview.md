# CampusFlow - Project Overview

## 1. What CampusFlow is

CampusFlow is a student academic task manager built for the Mobile Multi
Platform course. Students sign in, record academic tasks (subject, date, time,
notes, and reminder), finish tasks, review completed work in History, and manage
a local profile.

The current UAS build is a **frontend prototype with a complete backend API**.
The Expo app runs in Expo Go and as an optional web preview, stores task data
locally with AsyncStorage, and schedules local reminders with
`expo-notifications`. The Express backend implements auth, task CRUD, and
profile/password endpoints with bcrypt hashing and JWT against a local MySQL 8
schema; frontend API wiring remains planned.

## 2. Scope of the current stage

Included and working locally:

- Ten screens: Login, Register, Home, Create Task, Task Detail, Edit Task,
  History, Profile, Edit Profile, and Change Password
- Expo Router navigation with auth and main route groups
- Redux Toolkit state for auth, tasks, and profile
- Local task CRUD, Finish -> History, and delete from History
- Task persistence with AsyncStorage
- Local reminders (H-3, H-2, H-1, H-1 hour, and no reminder)
- Profile editing and camera/gallery avatar selection
- Shared blue-white design system
- Expo Go target and optional web preview
- Backend auth API (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`),
  task API (`/api/tasks`), and profile API (`/api/profile`,
  `/api/profile/password`) with bcrypt password hashing, JWT middleware,
  per-user ownership, validators, and `/api/health`
- MySQL 8 schema and local database (`users`, `tasks`, indexes, foreign key)

Prototype limitations (intentional):

- The frontend still uses a local demo session; it does not call the backend yet.
- Registration and Change Password in the app remain UI previews and do not
  persist accounts.
- Profile edits, avatar, and the demo session reset when the app reloads. Only
  tasks are persisted on the device.
- The backend auth, task, and profile APIs are verified separately with tests;
  the app does not consume them yet.
- The web preview cannot schedule native notifications.

## 3. Architecture

```
+------------------------------+
| CampusFlow (Expo)            |  React Native + Expo Go
| Expo Router + Redux Toolkit  |
| AsyncStorage + native APIs   |
+--------------+---------------+
               | REST/JSON (planned for the app)
+--------------v---------------+
| backend (Express)            |  routes -> validators -> controllers
| auth + tasks + profile done  |  -> services -> models
+--------------+---------------+
               | mysql2 (connected for auth, tasks, profile)
+--------------v---------------+
| MySQL                        |  users, tasks (applied locally)
+------------------------------+
```

The three parts are independent projects in one repository. Each has its own
dependencies, scripts, and environment file. The frontend never touches MySQL
directly; in the planned full integration it talks to the backend REST API. In
this build the Axios client and endpoint maps are prepared but never called, and
the backend APIs are exercised through backend tests and HTTP checks.

### Frontend responsibilities

- Presentation, navigation, and form validation
- Client-side state with Redux Toolkit
- Local task persistence with AsyncStorage
- Local notifications, camera, and gallery integration
- Expo Go compatibility and optional web preview

### Backend responsibilities

- HTTP routing and request validation
- Authentication and authorisation (register/login/me implemented; JWT protects
  task and profile routes)
- Business rules (task ownership, validation, finish/delete rules, profile
  uniqueness, and password change rules implemented)
- Persistence through the MySQL data layer (auth, task, and profile queries
  implemented)
- Consistent JSON responses and error handling

### Database responsibilities

- Durable storage of users and tasks (schema applied locally)
- Enforcing the one-to-many relationship (`users` -> `tasks`)
- Uniqueness of `email` and `student_id`
- Timestamps for auditing

## 4. Technology stack

| Layer     | Technology                                                        |
| --------- | ----------------------------------------------------------------- |
| Frontend  | React Native 0.88, Expo SDK 58 (managed), Expo Go                 |
| Frontend  | TypeScript 6 (strict), Expo Router, Redux Toolkit + React Redux   |
| Frontend  | AsyncStorage, `expo-notifications`, `expo-image-picker`, Axios    |
| Backend   | Node.js 18+, Express.js 5, JavaScript (ES modules), bcryptjs, JWT |
| Database  | MySQL 8, `mysql2` (connected; schema applied locally)             |
| Tooling   | npm, `tsc`, `expo-doctor`, Expo web/Android export                |

## 5. Design system

| Token        | Value     |
| ------------ | --------- |
| Primary      | `#172B4D` |
| Secondary    | `#315B91` |
| Light Blue   | `#EAF1FA` |
| Background   | `#F7F8FA` |
| White        | `#FFFFFF` |

Purple and violet tones are intentionally excluded from the palette.

## 6. Current status

- Frontend: ten screens implemented in strict TypeScript with Expo Router,
  Redux Toolkit local state, AsyncStorage task persistence, local reminders, and
  the shared blue-white theme. The app still uses local demo data.
- Backend: Express API with `/api/health`, auth register/login/me, task CRUD
  endpoints scoped to the signed-in user, and profile/password endpoints,
  bcrypt hashing, JWT middleware, validators, and tests.
- Database: MySQL 8 `campusflow` database applied locally with `users` and
  `tasks` tables, indexes, and foreign key from executable migrations.
- Verification: frontend `npm run typecheck` passes, `npx expo-doctor` reports
  20/20, and web/Android exports succeed; backend `npm test` passes 20/20 with
  MySQL running. See [`testing-checklist.md`](testing-checklist.md) for automated
  and device checks.

## 7. Guiding principles

1. **Separation of concerns** - three independent projects, clear boundaries.
2. **Feature-first frontend** - code grouped by domain (`auth`, `tasks`, `profile`).
3. **Layered backend** - routes, validators, controllers, services, models.
4. **No secrets in version control** - `.env` files stay local; examples only.
5. **Incremental delivery** - each stage is runnable before the next begins.
