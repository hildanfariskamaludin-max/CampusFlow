# UAS Mobile Multi Platform - CampusFlow

CampusFlow is a student academic task manager built as a mobile multi-platform
project. The Expo React Native frontend is implemented in strict TypeScript with
Expo Router and Redux Toolkit, and is connected end-to-end to the Express +
MySQL backend for authentication, tasks, and profile data. Session tokens,
device-local avatars, and local reminder ids stay on the device.

## Application preview

All screens below were refreshed from the integrated Expo web build (running
against the Express + MySQL backend) at a **390 × 844** mobile viewport (2×
scale). The same UI runs in Expo Go.

| Login | Register |
| --- | --- |
| <img src="documentation/screenshots/01-login.png" width="280" alt="Login screen" /> | <img src="documentation/screenshots/02-register.png" width="280" alt="Register screen" /> |

| Home | Create Task |
| --- | --- |
| <img src="documentation/screenshots/03-home.png" width="280" alt="Home screen" /> | <img src="documentation/screenshots/05-create-task.png" width="280" alt="Create task screen" /> |

| History | Task Detail |
| --- | --- |
| <img src="documentation/screenshots/04-history.png" width="280" alt="History screen" /> | <img src="documentation/screenshots/06-task-detail.png" width="280" alt="Task detail screen" /> |

| Edit Task | Profile |
| --- | --- |
| <img src="documentation/screenshots/07-edit-task.png" width="280" alt="Edit task screen" /> | <img src="documentation/screenshots/08-profile.png" width="280" alt="Profile screen" /> |

| Edit Profile | Change Password |
| --- | --- |
| <img src="documentation/screenshots/09-edit-profile.png" width="280" alt="Edit profile screen" /> | <img src="documentation/screenshots/10-change-password.png" width="280" alt="Change password screen" /> |

## Repository layout

| Path            | Description                                  |
| --------------- | -------------------------------------------- |
| `CampusFlow/`   | Expo React Native mobile app (Expo Go)       |
| `backend/`      | Node.js + Express REST API                   |
| `database/`     | MySQL migrations, seeds, and schema          |
| `documentation/`| Architecture, folder structure, roadmap, demo script, testing checklist, screenshots |

The three projects are independent: separate dependencies, scripts, and
environment files.

## Technology stack

**Frontend**

- React Native (Expo SDK 58, managed workflow)
- TypeScript (strict mode)
- Expo Go
- Expo Router (file-based routing)
- Redux Toolkit + React Redux
- `@react-native-async-storage/async-storage` (session, avatar map, reminder ids)
- `expo-file-system` (copies picked avatars into the app document directory)
- `expo-image-picker` (camera/gallery profile photo)
- `expo-notifications` (local task reminders)
- Axios (REST API client with Bearer JWT)

**Backend**

- Node.js 18+
- Express.js 5 (ES modules)
- `mysql2`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- nodemon (development)

**Database**

- MySQL 8 (InnoDB, utf8mb4)

**Language:** TypeScript (strict) for the frontend (`.ts` / `.tsx`); JavaScript
for the backend and build configuration.

## Brand colors

| Token      | Hex       |
| ---------- | --------- |
| Primary    | `#172B4D` |
| Secondary  | `#315B91` |
| Light Blue | `#EAF1FA` |
| Background | `#F7F8FA` |
| White      | `#FFFFFF` |

## Requirements

- Node.js 18 or newer (developed on Node 24)
- npm 9 or newer
- Expo Go on a phone (or an emulator)
- MySQL 8 (needed for the backend API and backend tests)

## Run the frontend

```bash
cd CampusFlow
npm install
npm start
```

Then scan the QR code with Expo Go. Press `w` for web, `a` for Android. The app
needs the backend below running for login, tasks, and profile data.

API base URL resolution in `CampusFlow/src/services/api.ts` is automatic:

1. `EXPO_PUBLIC_API_URL` when set in `CampusFlow/.env`
2. `http://localhost:5000/api` on web
3. `http://<Expo dev host>:5000/api` in Expo Go, derived from `hostUri`
4. `http://10.0.2.2:5000/api` on an Android emulator when the dev host is localhost

If automatic discovery does not work on a physical device, ensure both phone and PC are connected to the same Wi-Fi network without AP isolation, or run via Expo Go with automatic host detection.

Run `npm run typecheck` inside `CampusFlow` to type-check the app with
`tsc --noEmit`.

## Local notifications

Tasks can schedule a local reminder three days before, two days before, one day
before, or one hour before the deadline. New tasks default to the **H-3 (three
days before)** reminder; choose `No reminder` to disable it. Reminders are
scheduled on the device with `expo-notifications`, are rescheduled when a task is
edited, and are cancelled when a task is finished or deleted from History.
Tapping a reminder opens the matching task detail.

Local notifications work in Expo Go; remote push notifications do not. The
optional web preview cannot schedule notifications, but the reminder control and
saved preference remain visible for UI checks.

## Run the backend

MySQL 8 must be running. From the repository root, create and migrate the
database once:

```bash
mysql -u root -p < database/migrations/001_create_users.sql
mysql -u root -p < database/migrations/002_create_tasks.sql
mysql -u root -p < database/migrations/003_create_notifications.sql
mysql -u root -p < database/migrations/004_add_task_attachment.sql
```

Then configure and start the API:

```bash
cd backend
npm install
copy .env.example .env    # Windows
# cp .env.example .env    # macOS / Linux
npm run dev               # or: npm start
```

Fill `.env` with your local MySQL credentials and a long random `JWT_SECRET`
(see [`backend/README.md`](backend/README.md) for details). The API listens on
`http://localhost:5000` by default and checks the MySQL connection on startup.

Available now:

- `GET /api/health` - API and database health
- `POST /api/auth/register` - register with full name, Gmail, and password
- `POST /api/auth/login` - returns a JWT for valid credentials
- `GET /api/auth/me` - returns the signed-in user with `Authorization: Bearer <token>`
- `GET /api/tasks`, `POST /api/tasks`, `GET/PATCH/DELETE /api/tasks/:id`, and
  `PATCH /api/tasks/:id/finish` - task CRUD scoped to the signed-in user
- `POST` and `GET /api/tasks/:id/attachment` - authenticated task image
  attachment upload/download (JPEG, PNG, WebP; default max 2 MB)
- `GET /api/profile`, `PATCH /api/profile`, and `PATCH /api/profile/password` -
  profile read/update and password change

The frontend consumes the auth, task CRUD, and profile endpoints above. Auth and
tasks are loaded after sign-in, profile fields are refreshed through
`/api/profile`, and task/profile mutations are sent to MySQL. The task
attachment endpoints are backend-ready for the Tugas 2 multimedia requirement
and are not wired into the mobile UI yet. The mobile app still needs the backend
running; when it is unreachable, screens show an inline error or retry state. For
web testing the API allows the local web origin; for a physical device, the
phone and computer must share a network and the firewall must allow port `5000`.

> On a physical device, `localhost` points to the phone. Prefer the automatic
> Expo dev-host detection, or set `EXPO_PUBLIC_API_URL` to your computer's LAN
> IP in `CampusFlow/.env` and restart Expo.

## Environment files

- Root `.env.example` - overview of every variable
- `backend/.env.example` - server, MySQL, JWT, and optional upload placeholders
- `CampusFlow/.env.example` - optional Expo public API URL override

Copy the examples to `.env` locally. Example files contain placeholders only;
never commit real secrets. `CampusFlow/.env` is ignored by git.

## Scripts

| Location    | Command       | Purpose                          |
| ----------- | ------------- | -------------------------------- |
| `CampusFlow`| `npm start`   | Start Expo dev server            |
| `CampusFlow`| `npm run android` / `ios` / `web` | Start on a target platform |
| `CampusFlow`| `npm run typecheck` | Type-check with TypeScript   |
| `backend`   | `npm start`   | Start API with Node.js           |
| `backend`   | `npm run dev` | Start API with nodemon           |
| `backend`   | `npm test`    | Run backend tests                |

## Quality checks

Run from `CampusFlow/`:

```bash
npm run typecheck
npx expo-doctor
npx expo export --platform web
npx expo export --platform android
```

Run from `backend/` with MySQL running and `.env` configured:

```bash
npm test
```

Latest results: frontend typecheck passed, `expo-doctor` reports 20/20, and both
exports succeeded; backend tests pass 26/26 (auth, tasks, attachments, logout,
profile, validators, health, and smoke). A full-stack browser E2E run against the web export and live
MySQL backend passed register -> task create/edit/finish/history delete ->
profile update -> password change -> logout/login -> session reload, plus
device-local avatar persistence across reload. The manual Android/Expo Go
checklist is in [`documentation/testing-checklist.md`](documentation/testing-checklist.md).
The final presentation walkthrough is in
[`documentation/demo-script.md`](documentation/demo-script.md).

## Current status

- Frontend: all ten screens implemented in strict TypeScript with Expo Router,
  Redux Toolkit, and the shared blue-white theme. Register, login, session
  restore/refresh, logout, task CRUD/finish/delete, profile update, and password
  change call the backend through Axios with Bearer JWT. The session is persisted
  with AsyncStorage and cleared on logout or `401`. Tasks live in MySQL; local
  reminder ids are mapped per user on the device and scheduled/cancelled with
  `expo-notifications`. Avatars follow the approved device-local approach: the
  picked image is copied into the app document directory on native (or kept as a
  data URI on web) and mapped per account in AsyncStorage; nothing is uploaded.
  Screens include loading, inline error, and retry states. Expo Go is the primary
  target; an optional browser preview is enabled for quick desktop checks.
- Backend: Express API with working `/api/health`, auth endpoints including
  logout token revocation, task CRUD endpoints (`/api/tasks`), authenticated task
  attachment upload/download (`/api/tasks/:id/attachment`), and profile/password
  endpoints (`/api/profile`), bcrypt password hashing, JWT middleware, per-user
  task ownership, finish/delete business rules, validators, and 26 passing tests.
- Database: MySQL 8 schema applied locally (`users`, `tasks` with
  `attachment_url`, `notifications`, indexes, and foreign keys) through
  executable migrations and a consolidated `schema.sql`.
- Next stages: manual Android/Expo Go testing (native notifications, camera,
  gallery), refreshed screenshots, final report/proposal PDF, and optional APK
  once those deliverables are confirmed.

See `documentation/development-roadmap.md` for the planned stages.
