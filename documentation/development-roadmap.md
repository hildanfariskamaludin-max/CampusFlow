# Development Roadmap

> The UAS prototype delivers the frontend stages as a local-state app. Backend
> and database integration remain planned and are documented in the proposal as
> future work.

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

## Stage 3 - Database (planned)

- Create the `campusflow` database
- Execute `001_create_users.sql` and `002_create_tasks.sql`
- Verify constraints, indexes, and the users -> tasks relationship
- Connect the pool in `backend/src/config/database.js`

Exit criteria: schema applied locally; connection verified with a read-only query.

## Stage 4 - Authentication integration (planned)

- Backend: register/login endpoints, password hashing, JWT middleware, validators
- Frontend: replace the demo session with `authService` and token persistence
- Guarded navigation between auth and main route groups

Exit criteria: a user can register, sign in, and stay signed in after restart.

## Stage 5 - Task API integration (planned)

- Backend: CRUD endpoints scoped to the authenticated user
- Frontend: replace local task state with `taskService` calls
- Loading, empty, and error states

Exit criteria: a user can manage only their own tasks through the API.

## Stage 6 - Profile API integration (planned)

- Backend: read/update profile endpoints and avatar upload
- Frontend: connect `profileService` and persist profile data
- Logout flow that clears the stored session

Exit criteria: profile updates persist across devices and logout clears the session.

## Stage 7 - Quality and delivery (in progress)

Completed:

- Strict TypeScript typecheck
- `expo-doctor` 20/20
- Web and Android export verification
- Screenshots of all ten screens
- Backend smoke test
- Demo script (`documentation/demo-script.md`)

Remaining:

- Manual Android/Expo Go test, including local notifications
- Final report
- Optional APK build with `eas.json`

## Working agreement

1. One stage at a time; keep `main` runnable.
2. Update documentation whenever the structure changes.
3. Never commit `.env` files or credentials.
4. Keep the frontend in strict TypeScript; backend and build configuration stay
   JavaScript.
