# CampusFlow - Project Overview

## 1. What CampusFlow is

CampusFlow is a student academic task manager built for the Mobile Multi
Platform course. Students sign in, record academic tasks (subject, date, time,
notes, and reminder), finish tasks, review completed work in History, and manage
a local profile.

The current UAS build is a **frontend prototype**. It runs in Expo Go and as an
optional web preview, stores task data locally with AsyncStorage, and schedules
local reminders with `expo-notifications`. The Express backend and MySQL
database are still scaffolding; no real API or database is connected yet.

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

Prototype limitations (intentional):

- Login is a local demo session; no credentials are verified or stored.
- Registration and Change Password are UI previews and do not persist accounts.
- Profile edits, avatar, and the demo session reset when the app reloads. Only
  tasks are persisted.
- The backend has no endpoints and the database has not been created.
- The web preview cannot schedule native notifications.

## 3. Architecture

```
+------------------------------+
| CampusFlow (Expo)            |  React Native + Expo Go
| Expo Router + Redux Toolkit  |
| AsyncStorage + native APIs   |
+--------------+---------------+
               | REST/JSON (planned)
+--------------v---------------+
| backend (Express)            |  routes -> validators -> controllers
| shell only in this stage     |  -> services -> models (planned)
+--------------+---------------+
               | mysql2 (planned)
+--------------v---------------+
| MySQL                        |  users, tasks (planned)
+------------------------------+
```

The three parts are independent projects in one repository. Each has its own
dependencies, scripts, and environment file. In the planned architecture the
frontend never touches MySQL directly; it talks to the backend REST API. In this
prototype the Axios client and endpoint maps are prepared but never called.

### Frontend responsibilities

- Presentation, navigation, and form validation
- Client-side state with Redux Toolkit
- Local task persistence with AsyncStorage
- Local notifications, camera, and gallery integration
- Expo Go compatibility and optional web preview

### Backend responsibilities (planned)

- HTTP routing and request validation
- Authentication and authorisation
- Business rules (task ownership, field validation)
- Persistence through the MySQL data layer
- Consistent JSON responses and error handling

### Database responsibilities (planned)

- Durable storage of users and tasks
- Enforcing the one-to-many relationship (`users` -> `tasks`)
- Uniqueness of `email` and `student_id`
- Timestamps for auditing

## 4. Technology stack

| Layer     | Technology                                                        |
| --------- | ----------------------------------------------------------------- |
| Frontend  | React Native 0.88, Expo SDK 58 (managed), Expo Go                 |
| Frontend  | TypeScript 6 (strict), Expo Router, Redux Toolkit + React Redux   |
| Frontend  | AsyncStorage, `expo-notifications`, `expo-image-picker`, Axios    |
| Backend   | Node.js 18+, Express.js 5, JavaScript (ES modules)                |
| Database  | MySQL 8, `mysql2` (planned; not connected)                        |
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
  the shared blue-white theme.
- Backend: Express shell with empty routers; no endpoints or database calls.
- Database: SQL files contain design comments only; nothing has been executed.
- Verification: `npm run typecheck` passes, `npx expo-doctor` reports 20/20, and
  web/Android exports succeed. See
  [`testing-checklist.md`](testing-checklist.md) for automated and device checks.

## 7. Guiding principles

1. **Separation of concerns** - three independent projects, clear boundaries.
2. **Feature-first frontend** - code grouped by domain (`auth`, `tasks`, `profile`).
3. **Layered backend** - routes, validators, controllers, services, models.
4. **No secrets in version control** - `.env` files stay local; examples only.
5. **Incremental delivery** - each stage is runnable before the next begins.
