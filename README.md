# UAS Mobile Multi Platform - CampusFlow

CampusFlow is a student academic task manager built as a mobile multi-platform
project. The Expo React Native frontend is implemented in strict TypeScript with
Expo Router and Redux Toolkit. The Express backend now provides database-backed
authentication, task, and profile APIs; frontend API wiring is the next stage.

## Application preview

All screens below were captured from the Expo web build at a **390 × 844**
mobile viewport (2× scale). The same UI runs in Expo Go.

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
- `@react-native-async-storage/async-storage` (local task persistence)
- `expo-image-picker` (camera/gallery profile photo)
- `expo-notifications` (local task reminders)
- Axios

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

Then scan the QR code with Expo Go. Press `w` for web, `a` for Android.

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
- `GET /api/profile`, `PATCH /api/profile`, and `PATCH /api/profile/password` -
  profile read/update and password change

The frontend still uses local demo data until the API integration stages are
done. The frontend can keep running without the backend in the meantime.

> On a physical device, `localhost` points to the phone. Use your computer's LAN
> IP in `EXPO_PUBLIC_API_URL` when frontend API integration starts.

## Environment files

- Root `.env.example` - overview of every variable
- `backend/.env.example` - server, MySQL, and JWT placeholders
- `CampusFlow/.env.example` - Expo public API URL

Copy the examples to `.env` locally. Example files contain placeholders only;
never commit real secrets.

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
exports succeeded; backend tests pass 20/20 (auth, tasks, profile, validators,
health, and smoke). The manual Android/Expo Go checklist is in
[`documentation/testing-checklist.md`](documentation/testing-checklist.md).
The final presentation walkthrough is in
[`documentation/demo-script.md`](documentation/demo-script.md).

## Current status

- Frontend: all ten screens implemented in strict TypeScript with Expo Router,
  Redux Toolkit local state, and the shared blue-white theme. Login opens a local
  demo session; registration and password change are UI previews. Profile photos
  (camera/gallery + preview) are stored locally and never uploaded. Tasks and their
  reminder ids are saved with AsyncStorage; task reminders are scheduled locally
  with `expo-notifications` and cancelled when a task is finished or deleted.
  Profile edits, avatar, and the demo session reset after an app reload. No API
  calls are wired into the app yet. Expo Go is the primary target; an optional
  browser preview is enabled for quick desktop checks.
- Backend: Express API with working `/api/health`, auth endpoints, task CRUD
  endpoints (`/api/tasks`), and profile/password endpoints (`/api/profile`),
  bcrypt password hashing, JWT middleware, per-user task ownership,
  finish/delete business rules, validators, and 20 passing tests.
- Database: MySQL 8 schema applied locally (`users`, `tasks`, indexes, and
  foreign key) through executable migrations and a consolidated schema file.
- Next stages: frontend integration for auth, tasks, and profile, then manual
  Android/Expo Go testing and final deliverables.

See `documentation/development-roadmap.md` for the planned stages.
