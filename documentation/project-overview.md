# CampusFlow - Project Overview

## 1. What CampusFlow is

CampusFlow is a student academic task manager built for the Mobile Multi
Platform course. Students register and sign in with a Gmail address, record
academic tasks (subject, date, time, notes, and reminder), finish tasks, review
completed work in History, and manage their profile, password, and device-local
avatar.

The current UAS build is a **full-stack application**: the Expo React Native
frontend (Expo Go + optional web preview) is connected to an Express REST API
backed by MySQL 8. Accounts, profiles, and tasks are stored in MySQL, while the
login session, avatar images, and local reminder notification ids live on the
device.

## 2. Scope of the current stage

Included and working:

- Ten screens: Login, Register, Home, Create Task, Task Detail, Edit Task,
  History, Profile, Edit Profile, and Change Password
- Expo Router navigation with auth and main route groups, guarded by session
  state
- Redux Toolkit state for auth, tasks, and profile, with API-backed async thunks
- Real register/login/logout and persistent JWT session (`AsyncStorage`,
  restored and refreshed on launch, cleared on logout or `401`)
- Task CRUD, Finish -> History, and delete-from-History through `/api/tasks`
  with loading, inline error, and retry states
- Profile read/update and password change through `/api/profile`, with inline
  validation and API error messages
- Device-local avatar per account: copied into the app document directory on
  native (`expo-file-system`), stored as a data URI on web, mapped per user in
  AsyncStorage; never uploaded to MySQL
- Local reminders (H-3 default, H-2, H-1, H-1 hour, and none) scheduled/cancelled
  with `expo-notifications`; reminder ids mapped per user on the device
- Shared blue-white design system
- Expo Go target and optional web preview
- Backend auth API (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`),
  task API (`/api/tasks`), owner-scoped task attachment API
  (`POST/GET /api/tasks/:id/attachment`), profile API (`/api/profile`,
  `/api/profile/password`), bcrypt password hashing, JWT middleware, per-user
  ownership, validators, and `/api/health`
- MySQL 8 schema (`users`, `tasks` with `attachment_url`, `notifications`,
  indexes, foreign keys) and 25 passing backend tests

Intentional limitations:

- Avatars are local to each device/account (approved product decision); they are
  not synced across devices or stored in the API.
- The task attachment upload/download API is backend-ready for Tugas 2; the
  mobile UI does not yet pick or display task attachments.
- The web preview cannot schedule native local notifications; reminder controls
  and saved preferences remain visible and degrade safely.
- Manual Android/Expo Go verification of native notifications, camera, and
  gallery still requires a physical device or emulator.
- No APK has been built yet; Expo Go is the primary target.

## 3. Architecture

```
+------------------------------+
| CampusFlow (Expo)            |  React Native + Expo Go / web preview
| Expo Router + Redux Toolkit  |
| Axios (Bearer JWT)           |
| AsyncStorage: session,       |
| avatar map, reminder ids     |
| expo-file-system + native    |
+--------------+---------------+
               | REST/JSON (connected)
+--------------v---------------+
| backend (Express)            |  routes -> validators -> controllers
| auth + tasks + profile       |  -> services -> models
+--------------+---------------+
               | mysql2 (connected)
+--------------v---------------+
| MySQL                        |  users, tasks, notifications
+------------------------------+
```

The three parts are independent projects in one repository. Each has its own
dependencies, scripts, and environment file. The frontend never touches MySQL
directly; it talks to the backend REST API. `src/services/api.ts` resolves the
API base URL from `EXPO_PUBLIC_API_URL`, the Expo dev host (Expo Go), or
localhost (web/Android emulator fallback), attaches the stored JWT, and clears
the session on a protected-endpoint `401`.

### Frontend responsibilities

- Presentation, navigation, and form validation
- Client-side state with Redux Toolkit and API thunks
- Session persistence and Bearer token attachment
- Device-local avatar storage (per account) and local reminder mapping
- Local notifications, camera, and gallery integration
- Expo Go compatibility and optional web preview

### Backend responsibilities

- HTTP routing and request validation
- Authentication and authorisation (register/login/me; JWT protects task and
  profile routes)
- Business rules (task ownership, validation, finish/delete rules, profile
  uniqueness, and password change rules)
- Persistence through the MySQL data layer (auth, task, and profile queries)
- Consistent JSON responses and error handling

### Database responsibilities

- Durable storage of users and tasks
- Enforcing the one-to-many relationship (`users` -> `tasks`)
- Uniqueness of `email` and `student_id`
- Timestamps for auditing

## 4. Technology stack

| Layer     | Technology                                                        |
| --------- | ----------------------------------------------------------------- |
| Frontend  | React Native 0.88, Expo SDK 58 (managed), Expo Go                 |
| Frontend  | TypeScript 6 (strict), Expo Router, Redux Toolkit + React Redux   |
| Frontend  | Axios, AsyncStorage, `expo-file-system`, `expo-notifications`, `expo-image-picker` |
| Backend   | Node.js 18+, Express.js 5, JavaScript (ES modules), bcryptjs, JWT |
| Database  | MySQL 8, `mysql2`                                                  |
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
  Redux Toolkit, and the shared blue-white theme. Auth, tasks, and profile are
  wired to the backend; session restoration, loading/error/retry states, local
  reminder sync, and device-local avatars are implemented. Removed the old local
  task prototype files (`useTaskPersistence`, `taskPersistence`, `demoData`).
- Backend: Express API with `/api/health`, auth register/login/me/logout, task
  CRUD endpoints scoped to the signed-in user, owner-scoped task attachment
  endpoints, profile/password endpoints, bcrypt hashing, JWT middleware,
  validators, and 26 passing tests.
- Database: MySQL 8 `campusflow` database applied locally with `users`, `tasks`,
  and `notifications` tables, indexes, and foreign keys from executable
  migrations.
- Verification: frontend `npm run typecheck` passes, `npx expo-doctor` reports
  20/20, web/Android exports succeed, backend `npm test` passes 20/20 with MySQL
  running, and a full-stack browser E2E scenario passed against the web export +
  live backend (register, task create/edit/finish/history delete, profile update,
  password change, logout/login, session reload, avatar persistence, old
  password rejection). Manual Android/Expo Go checks remain pending; see
  [`testing-checklist.md`](testing-checklist.md).

## 7. Guiding principles

1. **Separation of concerns** - three independent projects, clear boundaries.
2. **Feature-first frontend** - code grouped by domain (`auth`, `tasks`, `profile`).
3. **Layered backend** - routes, validators, controllers, services, models.
4. **No secrets in version control** - `.env` files stay local; examples only.
5. **Incremental delivery** - each stage is runnable before the next begins.
