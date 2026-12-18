# CampusFlow Mobile App

Student task management app built with Expo / React Native and strict TypeScript.
This package contains the frontend. The REST API in `../backend` now provides
auth endpoints, but this app is not wired to it yet. Tasks are persisted locally
with AsyncStorage, while the demo session, profile, and avatar live in Redux
memory.

## Run with Expo Go

```bash
cd CampusFlow
npm install
npm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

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

See [`../documentation/testing-checklist.md`](../documentation/testing-checklist.md)
for the manual Android/Expo Go checklist.

## Web preview (optional)

The app target is Expo Go. A browser preview is also available:

```bash
npm run web
```

Then open `http://localhost:8081`. The web build swaps the native date/time
picker for the browser's HTML date/time input because
`@react-native-community/datetimepicker` has no web implementation. The Expo Go
build keeps using the native pickers. The browser preview also cannot schedule
local notifications; reminder scheduling is available in Expo Go/native builds.

## Routing

Routing uses Expo Router, so every file in `app/` is a URL:

- `app/_layout.tsx` mounts the Redux provider and redirects between the
  `(auth)` and `(tabs)` groups based on the local demo session.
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

Captured from the web preview at a 390 × 844 mobile viewport (2× scale). The
full-resolution files live in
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

## Demo notes

- Login accepts any valid email and a password of 6+ characters. It only opens a
  local session; no credentials are stored, verified, or sent anywhere.
- Registration and password change are UI previews and do not persist data.
- Profile photos can be taken with the camera (mobile) or chosen from the
  gallery, previewed, and stored as a local URI in Redux. Nothing is uploaded.
  Profile edits, the avatar, and the demo session reset when the app reloads;
  only tasks are persisted.
- Task reminders use `expo-notifications` and are scheduled locally three days
  before, two days before, one day before, or one hour before the deadline. New
  tasks default to **H-3 (three days before)**; choose `No reminder` to disable
  it. Editing a task reschedules its reminder; finishing a task or deleting it
  from History cancels the pending notification. Tapping a reminder opens the
  task detail. Local notifications work in Expo Go, while remote push
  notifications do not. The web preview cannot schedule notifications. If
  permission is denied or the reminder time is already in the past, the task is
  still saved without a pending notification.
- Tasks are saved locally with AsyncStorage and restored when the app launches.
  On first launch, three active demo items plus one finished item seed the list.
  Finishing, editing, and deleting update the saved copy.
- The Axios instance in `src/services/api.ts` and the endpoint maps in the
  services are prepared for the backend stage but never called.

## Structure

```
app/                # Expo Router routes (file-based)
├── _layout.tsx     # Redux provider, auth redirect, notification listener
├── (auth)/         # login, register
├── (tabs)/         # index (Home), add (Create Task), history
├── tasks/          # [taskId], [taskId]/edit
└── profile/        # index, edit, change-password

src/
├── components/     # buttons, inputs, cards, shared components
├── features/       # auth, tasks, profile (screens + feature components)
├── services/       # api + endpoint maps + local notification service
├── store/          # Redux Toolkit store, slices, AsyncStorage persistence
├── hooks/          # status bar, Redux hooks, task persistence
├── constants/      # route paths, demo data, reminder options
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
