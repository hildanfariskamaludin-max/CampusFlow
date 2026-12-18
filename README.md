# UAS Mobile Multi Platform - CampusFlow

CampusFlow is a student academic task manager built as a mobile multi-platform
project. The Expo React Native frontend is implemented in strict TypeScript with
Expo Router and Redux Toolkit; the backend and database are still scaffolding.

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
- `mysql2`, `cors`, `dotenv`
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
- MySQL 8 (only needed from the database stage)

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

```bash
cd backend
npm install
copy .env.example .env    # Windows
# cp .env.example .env    # macOS / Linux
npm run dev               # or: npm start
```

The API listens on `http://localhost:5000` by default. At this stage only the
generic 404 handler answers; no endpoints exist yet.

> On a physical device, `localhost` points to the phone. Use your computer's LAN
> IP in `EXPO_PUBLIC_API_URL` once endpoints are implemented.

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

Latest results: typecheck passed, `expo-doctor` reports 20/20, and both exports
succeeded. The manual Android/Expo Go checklist is in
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
  Profile edits, avatar, and the demo session reset after an app reload. No backend
  is connected. Expo Go is the primary target; an optional browser preview is
  enabled for quick desktop checks.
- Backend: Express shell with empty routers; no endpoints or database calls.
- Database: SQL files contain documentation comments only; nothing executed.

See `documentation/development-roadmap.md` for the planned stages.
