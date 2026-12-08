# Development Roadmap

> The current UAS build already ships the frontend stages as a local-state demo:
> design foundations, Expo Router navigation, auth preview, task create/edit/
> finish/history, profile, camera/gallery avatar, and local task reminders. The
> backend and database stages below remain planned.

## Stage 0 - Initialization (delivered)

Delivered:

- Repository skeleton with three independent projects
- Expo managed project that runs in Expo Go
- Express application shell with empty route modules
- MySQL migration/schema/seed placeholders
- Theme tokens and folder structure
- Environment templates and documentation

Exit criteria: frontend and backend both start independently; no feature logic.

## Stage 1 - Design foundations

- Replace placeholder screens with shared UI primitives (buttons, inputs, cards)
- Apply the CampusFlow theme tokens consistently
- Add a small component showcase screen (temporary, removed afterwards)

Exit criteria: visual language agreed and reusable components documented.

## Stage 2 - Navigation shell

- Implement `RootNavigator`, `AuthNavigator`, `MainNavigator`
- Connect React Navigation with the theme
- Static placeholder screens for each route (no data)

Exit criteria: every planned route is reachable; back behaviour is correct.

## Stage 3 - Database

- Create the `campusflow` database
- Execute `001_create_users.sql` and `002_create_tasks.sql`
- Verify constraints, indexes, and the users -> tasks relationship
- Connect the pool in `backend/src/config/database.js`

Exit criteria: schema applied locally; connection verified with a read-only query.

## Stage 4 - Authentication

- Backend: register/login endpoints, password hashing, JWT middleware, validators
- Frontend: auth screens, `authService`, `authSlice`, token persistence
- Guarded navigation between Auth and Main stacks

Exit criteria: a user can register, sign in, and stay signed in after restart.

## Stage 5 - Tasks

- Backend: CRUD endpoints scoped to the authenticated user
- Frontend: task list, create/edit form, `taskService`, `taskSlice`
- Empty, loading, and error states

Exit criteria: a user can manage only their own tasks.

## Stage 6 - Profile

- Backend: read/update profile endpoints
- Frontend: profile screen, `profileService`, `profileSlice`
- Logout flow

Exit criteria: profile updates persist and logout clears session state.

## Stage 7 - Quality and delivery

- Unit and integration tests (`npm test` in `backend/`)
- Consistent error responses and API documentation
- Performance pass on lists and forms
- Final UAS demonstration build and report

## Working agreement

1. One stage at a time; keep `main` runnable.
2. Update documentation whenever the structure changes.
3. Never commit `.env` files or credentials.
4. Keep the frontend in strict TypeScript; backend and build configuration stay JavaScript.
