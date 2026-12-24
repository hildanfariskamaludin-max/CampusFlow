# Development Roadmap

> The UAS project started as a frontend local-state prototype. The MySQL schema,
> backend auth/task/profile APIs, and frontend API integration are now complete.
> Remaining work is manual Android/Expo Go verification and final deliverables.

## Stage 0 - Initialization (delivered)

Delivered:

- Repository skeleton with three independent projects
- Expo managed project that runs in Expo Go
- Express application shell with empty route modules
- MySQL migration/schema/seed placeholders
- Theme tokens and folder structure
- Environment templates and documentation

Exit criteria: frontend and backend both start independently; no feature logic.

## Stage 1 - Design foundations (delivered)

- Shared UI primitives for buttons, inputs, cards, dialogs, and headers
- CampusFlow theme tokens applied consistently
- Reusable feature components such as `TaskForm`, `ReminderPicker`, and
  `PhotoPickerDialog`
- Shared `LoadingState` and `FormMessage` feedback components added during
  integration

Exit criteria: visual language agreed and reusable components documented.

## Stage 2 - Frontend application (delivered)

- Expo Router route groups for auth, tabs, task forms/details, and profile
- Ten screens: Login, Register, Home, Create Task, Task Detail, Edit Task,
  History, Profile, Edit Profile, and Change Password
- Redux Toolkit state for auth, tasks, and profile
- Local task CRUD, Finish -> History, and delete from History (later replaced by
  API-backed thunks in Stages 4-6)
- Local reminders (H-3, H-2, H-1, H-1 hour, and none)
- Camera/gallery avatar selection
- Optional web preview for desktop checks

Exit criteria: every planned route is reachable, the main task flow works, and
the app runs in Expo Go.

## Stage 3 - Database (delivered)

Delivered:

- Created the `campusflow` database locally on MySQL 8
- Executed `001_create_users.sql`, `002_create_tasks.sql`,
  `003_create_notifications.sql`, and `004_add_task_attachment.sql`
- Verified `users`/`tasks`/`notifications` constraints, indexes, and their foreign
  keys, including `tasks.attachment_url` for authenticated task attachments
- Connected the `mysql2` pool in `backend/src/config/database.js` with a startup
  connection check

Exit criteria met: schema applied locally and connection verified by the startup
check and `/api/health`.

## Stage 4 - Authentication integration (delivered)

Delivered (backend):

- Register, login, and me endpoints under `/api/auth`
- `bcryptjs` password hashing, JWT sign/verify middleware, auth validators
- Integration and validator tests (included in the passing backend suite)
- Gmail-only registration matching the frontend form

Delivered (frontend):

- `authService` calls real register/login/me endpoints
- `{ token, user }` persisted under `campusflow.session.v1` in AsyncStorage
- Axios request interceptor attaches `Authorization: Bearer <token>`
- Startup boot gate restores the cached session and refreshes it with `/me`
- Logout and protected-endpoint `401` clear the session, tasks, profile, and
  local reminder mappings
- Login/Register screens show loading and API error banners

Exit criteria met: a user can register, sign in, stay signed in after restart,
and sign out cleanly.

## Stage 5 - Task API integration (delivered)

Delivered (backend):

- Task CRUD routes, controller, service, model, and validators
- Per-user ownership scoping and `?status=active|finished` filtering
- Finish endpoint (idempotent), active-only editing, finished-only deletion
- Integration tests for CRUD, validation, business rules, and user isolation

Delivered (frontend):

- `taskService` replaces the local task prototype; tasks are loaded from MySQL
- All task CRUD/finish/delete flows are Redux async thunks with session guards
- Loading, inline error, retry, and disabled-submit states on Home, History,
  Task Detail, Add Task, and Edit Task
- Reminder ids stay device-side in `campusflow.reminders.v1` keyed by user and
  task; fetch schedules missing reminders for active tasks, edits reschedule,
  finish/delete cancel, logout/`401` cancels all and clears mappings
- Removed `useTaskPersistence`, `taskPersistence`, and `demoData`

Exit criteria met: a user can manage only their own tasks through the API, with
local reminders synchronized around task mutations.

## Stage 6 - Profile API integration (delivered)

Delivered (backend):

- Profile read/update and password change endpoints scoped to the signed-in user
- Email/student-id uniqueness checks and profile/password validators
- `avatarUrl` field support in the API
- Integration tests for profile and password flows

Delivered (frontend):

- `profileService` calls real `GET/PATCH /api/profile` and
  `PATCH /api/profile/password`
- `useProfileSync` refreshes MySQL profile fields and loads the device avatar
  after sign-in/restore; updated user is synced to auth/session storage
- Edit Profile and Change Password show loading, inline API error messages, and
  success states; wrong current password stays an inline `400` error
- Avatar decision: **device-local per account** (AsyncStorage map
  `campusflow.avatars.v1`; native images copied to `Paths.document/avatars/` via
  `expo-file-system`; web stored as data URI). Not uploaded to MySQL.
- Logout clears the stored session and local data; existing JWT remains valid
  after email/password changes

Exit criteria met: profile fields persist in MySQL across sign-ins/devices,
avatar persists locally per account, and logout clears the session.

## Stage 7 - Quality and delivery (in progress)

Completed:

- Strict TypeScript typecheck
- `expo-doctor` 20/20
- Web and Android export verification
- Backend tests 25/25 (auth, tasks, attachments, profile, validators, health,
  and smoke)
- Authenticated task attachment upload/download endpoint with JPEG/PNG/WebP
  validation, 2 MB default limit, owner-only access, and file cleanup
- Full-stack browser E2E against the web export + live backend (auth, tasks,
  history, profile, password, session reload, avatar persistence, old password
  rejection)
- MySQL schema applied locally with a verified pool connection
- Documentation refreshed for the integrated full-stack architecture
- All ten screenshots refreshed from the integrated full-stack build

Remaining:

- Manual Android/Expo Go test with a device/emulator, including native local
  notifications, camera, and gallery
- Final report and proposal PDF (needs student identity details)
- Optional APK build with `eas.json` or local Gradle (build method to confirm)

## Working agreement

1. One stage at a time; keep `main` runnable.
2. Update documentation whenever the structure changes.
3. Never commit `.env` files or credentials.
4. Keep the frontend in strict TypeScript; backend and build configuration stay
   JavaScript.
