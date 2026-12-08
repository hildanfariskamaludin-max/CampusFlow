# CampusFlow Mobile App

Student task management app built with Expo / React Native and strict TypeScript.
This package contains the frontend; the REST API in `../backend` is not connected
yet and all data lives in local Redux state.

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

## Web preview (optional)

The app target is Expo Go. A browser preview is also available:

```bash
npm run web
```

Then open `http://localhost:8081`. The web build swaps the native date/time
picker for the browser's HTML date/time input because
`@react-native-community/datetimepicker` has no web implementation. The Expo Go
build keeps using the native pickers.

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
- Tasks are seeded with three active demo items plus one finished item for the
  History tab. Tasks stay in Redux memory and reset when the app reloads.
- The Axios instance in `src/services/api.ts` and the endpoint maps in the
  services are prepared for the backend stage but never called.

## Structure

```
app/                # Expo Router routes (file-based)
├── _layout.tsx     # Redux provider + auth redirect
├── (auth)/         # login, register
├── (tabs)/         # index (Home), add (Create Task), history
├── tasks/          # [taskId], [taskId]/edit
└── profile/        # index, edit, change-password

src/
├── components/     # buttons, inputs, cards, shared components
├── features/       # auth, tasks, profile (screens + feature components)
├── services/       # api + endpoint maps
├── store/          # Redux Toolkit store and slices
├── hooks/          # useStatusBar, Redux hooks
├── constants/      # route paths + demo data
├── types/          # shared models + icon names
├── utils/          # date/number/text helpers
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
