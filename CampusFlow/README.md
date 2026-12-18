# CampusFlow Mobile App

Student task management app built with Expo / React Native and strict TypeScript.
This package contains the frontend, connected end-to-end to the REST API in
`../backend` (Express + MySQL). Authentication, tasks, and profile fields are
backed by MySQL. The login session, avatars, and reminder notification ids are
kept on the device.

## Run with Expo Go

Start MySQL and the backend first (see [`../backend/README.md`](../backend/README.md)),
then:

```bash
cd CampusFlow
npm install
npm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

### API base URL

`src/services/api.ts` picks the API base URL automatically:

1. `EXPO_PUBLIC_API_URL` from `CampusFlow/.env` when present
2. `http://localhost:5000/api` on web
3. `http://<Expo dev host>:5000/api` in Expo Go, derived from the Metro `hostUri`
4. `http://10.0.2.2:5000/api` on an Android emulator when the dev host is localhost

On a physical phone, the phone and computer must be on the same Wi-Fi network
and the firewall must allow port `5000`. If auto-detection fails, copy
`.env.example` to `.env`, set your computer's LAN IP (for example
`EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api`), and restart Expo. `.env` is
ignored by git.

## Type checking

The app is written in strict TypeScript. Run:

```bash
npm run typecheck
```

This calls `tsc --noEmit` and checks every `.ts` / `.tsx` file against the
Expo + React Native types.

## Quality checks

Latest automated results:

- `npm run typecheck` - pass
- `npx expo-doctor` - 20/20
- `npx expo export --platform web` - pass
- `npx expo export --platform android` - pass
- Full-stack browser E2E against the web export + live backend - pass

See [`../documentation/testing-checklist.md`](../documentation/testing-checklist.md)
for the manual Android/Expo Go checklist.

## Web preview (optional)

The app target is Expo Go. A browser preview is also available:

```bash
npm run web
```

Then open `http://localhost:8081`. The web build talks to the same backend at
`http://localhost:5000/api`, swaps the native date/time picker for the browser's
HTML date/time input, and stores the local avatar as a data URI in AsyncStorage.
The browser preview cannot schedule native local notifications; reminder
scheduling is available in Expo Go/native builds.

## Routing

Routing uses Expo Router, so every file in `app/` is a URL:

- `app/_layout.tsx` mounts the Redux provider, restores the saved session, runs
  the auth redirect, and syncs tasks/profile after sign-in.
- `app/(auth)/` is the unauthenticated stack.
- `app/(tabs)/` holds the Home, Create Task, and History bottom tabs.
- `app/tasks/` and `app/profile/` hold the stacked form/detail screens. Profile is
  opened from the avatar on Home.

Screen components still live in `src/features/`; each route file re-exports the
matching screen so UI code stays organised by feature.

## Implemented screens

| Screen          | Path                       |
| --------------- | -------------------------- |
| Login           | `/login`                   |
| Register        | `/register`                |
| Home / Tasks    | `/`                        |
| Add Task        | `/add`                     |
| History         | `/history`                 |
| Task Detail     | `/tasks/[taskId]`          |
| Edit Task       | `/tasks/[taskId]/edit`     |
| Profile         | `/profile`                 |
| Edit Profile    | `/profile/edit`            |
| Change Password | `/profile/change-password` |

## Screenshots

Refreshed from the integrated web preview (with the MySQL-backed demo account)
at a 390 × 844 mobile viewport (2× scale). The full-resolution files live in
[`../documentation/screenshots`](../documentation/screenshots).

| Login | Register |
| --- | --- |
| <img src="../documentation/screenshots/01-login.png" width="260" alt="Login" /> | <img src="../documentation/screenshots/02-register.png" width="260" alt="Register" /> |

| Home | Create Task |
| --- | --- |
| <img src="../documentation/screenshots/03-home.png" width="260" alt="Home" /> | <img src="../documentation/screenshots/05-create-task.png" width="260" alt="Create Task" /> |

| History | Task Detail |
| --- | --- |
| <img src="../documentation/screenshots/04-history.png" width="260" alt="History" /> | <img src="../documentation/screenshots/06-task-detail.png" width="260" alt="Task Detail" /> |

| Edit Task | Profile |
| --- | --- |
| <img src="../documentation/screenshots/07-edit-task.png" width="260" alt="Edit Task" /> | <img src="../documentation/screenshots/08-profile.png" width="260" alt="Profile" /> |

| Edit Profile | Change Password |
| --- | --- |
| <img src="../documentation/screenshots/09-edit-profile.png" width="260" alt="Edit Profile" /> | <img src="../documentation/screenshots/10-change-password.png" width="260" alt="Change Password" /> |

## Full-stack behaviour

- **Register/Login:** `POST /api/auth/register` (full name, Gmail, password 6–72
  characters; `studentId` optional) and `POST /api/auth/login` return a JWT and
  user. The app stores `{ token, user }` under `campusflow.session.v1` in
  AsyncStorage, attaches `Authorization: Bearer <token>` to API calls, validates
  the session with `GET /api/auth/me` on startup, and clears the session on logout
  or any protected-endpoint `401`.
- **Tasks:** Home, Create, Detail, Edit, and History use `/api/tasks` for list,
  create, update, finish, and delete. All requests are ownership-scoped on the
  backend. Screens show loading, inline error, and retry states while fetching or
  mutating. Finish is allowed only from active tasks and moves the item to
  History; delete is available only in History.
- **Profile and password:** Profile reads `GET /api/profile`, Edit Profile sends
  `PATCH /api/profile` (`fullName`, `email`, `studentId`), and Change Password
  sends `PATCH /api/profile/password`. Duplicate email/student ID and wrong
  current password errors are shown inline. Existing JWTs remain valid after an
  email or password change; use the new password at the next sign-in.
- **Avatar (approved device-local approach):** the picked photo is copied into
  `Paths.document/avatars/` on native and mapped per user id in AsyncStorage
  (`campusflow.avatars.v1`). On web the picker image is stored as a data URI.
  The avatar never goes to MySQL and is not shared across devices. Replacing or
  removing a photo deletes the previous managed file.
- **Reminders:** task reminder ids stay device-only, mapped per user and task in
  AsyncStorage (`campusflow.reminders.v1`). `expo-notifications` schedules
  reminders three days before, two days before, one day before, or one hour before
  the deadline. New tasks default to **H-3**; choose `No reminder` to disable it.
  Editing cancels the old reminder and schedules the new choice; finishing or
  deleting cancels it. After login, missing reminders are scheduled for active
  tasks on that device. Tapping a reminder opens the task detail. Logout/`401`
  cancels all local reminders and clears the mapping. Local notifications work in
  Expo Go; remote push notifications do not. The web preview cannot schedule
  notifications. If permission is denied or the reminder time is in the past, the
  task is still saved without a pending notification.

## Structure

```
app/                # Expo Router routes (file-based)
├── _layout.tsx     # Redux provider, session boot/restore, auth redirect, sync hooks, notification listener
├── (auth)/         # login, register
├── (tabs)/         # index (Home), add (Create Task), history
├── tasks/          # [taskId], [taskId]/edit
└── profile/        # index, edit, change-password

src/
├── components/     # buttons, inputs, cards, shared components (FormMessage, LoadingState, ...)
├── features/       # auth, tasks, profile (screens + feature components)
├── services/       # api, authService, taskService, profileService, session/avatar/reminder storage, notifications
├── store/          # Redux Toolkit store + slices with API thunks
├── hooks/          # status bar, Redux hooks, useTaskSync, useProfileSync
├── constants/      # route paths, reminder options
├── types/          # shared models + icon names
├── utils/          # date/number/text helpers + reminder date math
└── theme/          # colors, typography, spacing, radius, shadows
```

## Design system

Only the CampusFlow palette is used:

| Token      | Value     |
| ---------- | --------- |
| Primary    | `#172B4D` |
| Secondary  | `#315B91` |
| Light Blue | `#EAF1FA` |
| Background | `#F7F8FA` |
| White      | `#FFFFFF` |

All colors, radii, spacings, and shadows are defined in `src/theme/`.
