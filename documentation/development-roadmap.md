# Development Roadmap

> The UAS prototype started as a frontend local-state app. The MySQL schema and
> backend auth, task, and profile APIs are now implemented; frontend API wiring
> remains planned.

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

Exit criteria: visual language agreed and reusable components documented.

## Stage 2 - Frontend application (delivered)

- Expo Router route groups for auth, tabs, task forms/details, and profile
- Ten screens: Login, Register, Home, Create Task, Task Detail, Edit Task,
  History, Profile, Edit Profile, and Change Password
- Redux Toolkit state for auth, tasks, and profile
- Local task CRUD, Finish -> History, and delete from History
- AsyncStorage task persistence
- Local reminders (H-3, H-2, H-1, H-1 hour, and none)
- Camera/gallery avatar selection
- Optional web preview for desktop checks

Exit criteria: every planned route is reachable, the main task flow works
locally, and the app runs in Expo Go.

## Stage 3 - Database (delivered)

Delivered:

- Created the `campusflow` database locally on MySQL 8
- Executed `001_create_users.sql` and `002_create_tasks.sql`
- Verified `users`/`tasks` constraints, indexes, and the users -> tasks foreign key
- Connected the `mysql2` pool in `backend/src/config/database.js` with a startup
  connection check

Exit criteria met: schema applied locally and connection verified by the startup
check and `/api/health`.

## Stage 4 - Authentication integration (in progress)

Delivered (backend):

- Register, login, and me endpoints under `/api/auth`
- `bcryptjs` password hashing, JWT sign/verify middleware, auth validators
- Integration and validator tests (included in the passing backend suite)
- Gmail-only registration matching the frontend form

Remaining (frontend):

- Replace the demo session with `authService` and token persistence
- Guarded navigation between auth and main route groups

Exit criteria: a user can register, sign in, and stay signed in after restart.

## Stage 5 - Task API integration (in progress)

Delivered (backend):

- Task CRUD routes, controller, service, model, and validators
- Per-user ownership scoping and `?status=active|finished` filtering
- Finish endpoint (idempotent), active-only editing, finished-only deletion
- Integration tests for CRUD, validation, business rules, and user isolation

Remaining (frontend):

- Replace local task state with `taskService` API calls
- Loading, empty, and error states
- Keep local notification ids device-side while tasks live in MySQL

Exit criteria: a user can manage only their own tasks through the API.

## Stage 6 - Profile API integration (in progress)

Delivered (backend):

- Profile read/update and password change endpoints scoped to the signed-in user
- Email/student-id uniqueness checks and profile/password validators
- `avatarUrl` field support in the API
- Integration tests for profile and password flows

Remaining (frontend):

- Connect `profileService` and persist profile data in the app
- Avatar persistence approach (device-local vs backend upload) still to decide
- Logout flow that clears the stored session

Exit criteria: profile updates persist across devices and logout clears the session.

## Stage 7 - Quality and delivery (in progress)

Completed:

- Strict TypeScript typecheck
- `expo-doctor` 20/20
- Web and Android export verification
- Screenshots of all ten screens
- Backend tests 20/20 (auth, tasks, profile, validators, health, and smoke)
- MySQL schema applied locally with a verified pool connection
- Demo script (`documentation/demo-script.md`)

Remaining:

- Stage 4-6 frontend API integration (auth, tasks, profile)
- Manual Android/Expo Go test, including local notifications
- Refreshed screenshots after integration
- Final report and proposal PDF
- Optional APK build with `eas.json`

## Working agreement

1. One stage at a time; keep `main` runnable.
2. Update documentation whenever the structure changes.
3. Never commit `.env` files or credentials.
4. Keep the frontend in strict TypeScript; backend and build configuration stay
   JavaScript.
