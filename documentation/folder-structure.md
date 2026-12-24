# Folder Structure

## Root

```
UAS-Mobile-MultiPlatform/
├── CampusFlow/        # Expo React Native mobile app
├── backend/           # Express REST API
├── database/          # MySQL migrations, seeds, schema
├── documentation/     # Project documentation
├── proposal.md        # UAS proposal and design document
├── README.md
├── .gitignore
└── .env.example
```

The backend and database are **siblings** of the mobile app, not children of it.

## CampusFlow (mobile app)

```
CampusFlow/
├── app/               # Expo Router file-based routes
│   ├── _layout.tsx    # Redux provider, session boot/restore, auth redirect, sync hooks, notification listener
│   ├── (auth)/        # login, register
│   ├── (tabs)/        # Home, Create Task, History
│   ├── tasks/         # task detail and edit
│   └── profile/       # profile, edit profile, change password
├── assets/
│   ├── images/        # Splash and general images
│   ├── icons/         # App icon, adaptive icon, favicon
│   └── fonts/         # Custom font files (empty for now)
├── src/
│   ├── components/
│   │   ├── common/    # Shared presentational components (headers, dialogs, FormMessage, LoadingState, ...)
│   │   ├── buttons/   # Button variants
│   │   ├── inputs/    # Text and date/time inputs
│   │   └── cards/     # Task card, menu row
│   ├── features/
│   │   ├── auth/
│   │   │   ├── screens/
│   │   │   └── components/
│   │   ├── tasks/
│   │   │   ├── screens/
│   │   │   └── components/   # TaskForm, ReminderPicker
│   │   └── profile/
│   │       ├── screens/
│   │       └── components/   # PhotoPickerDialog
│   ├── services/      # api, authService, taskService, profileService, session/avatar/reminder storage, notification service
│   ├── store/         # Redux Toolkit store and slices with API async thunks
│   ├── hooks/         # useStatusBar, useTaskSync, useProfileSync, typed Redux hooks
│   ├── constants/     # Route paths and reminder options (demo data removed)
│   ├── types/         # Shared domain models and icon names
│   ├── utils/         # Date, reminder, formatting, validation helpers
│   └── theme/         # Colors, typography, spacing, radius, shadows
├── .env.example       # Optional EXPO_PUBLIC_API_URL override
├── app.json           # Expo configuration
├── tsconfig.json      # Strict TypeScript configuration
├── package.json
└── README.md
```

Why each folder exists:

- **app/** - Expo Router route files; each re-exports a screen from `src/features`.
- **assets/** - static files bundled by Metro; grouped by type.
- **components/** - design-system building blocks with no business logic.
- **features/** - one folder per domain, colocated screens/components/services.
- **services/** - Axios API client and typed service clients (`authService`,
  `taskService`, `profileService`), device storage helpers (`sessionStorage`,
  `avatarStorage`, `reminderStorage`), and local notification scheduling.
- **store/** - Redux Toolkit setup; `slices/` mirrors the feature domains and
  holds API async thunks for auth, tasks, and profile. Device storage keys:
  `campusflow.session.v1` (session), `campusflow.avatars.v1` (per-user avatar
  URI), and `campusflow.reminders.v1` (per-user task reminder ids).
- **hooks/** - shared behaviour such as status-bar styling, typed Redux hooks,
  and `useTaskSync` / `useProfileSync` that load account data after sign-in.
- **constants/** - route names and reminder options.
- **types/** - domain models shared by screens, slices, and services.
- **utils/** - formatting, validation, and date/reminder helpers with no React dependency.
- **theme/** - single source of truth for visual tokens.

## backend

```
backend/
├── src/
│   ├── config/        # environment.js, database.js (lazy MySQL pool)
│   ├── controllers/   # authController.js, taskController.js, profileController.js
│   ├── middleware/    # authMiddleware.js (JWT), uploadMiddleware.js, errorMiddleware.js
│   ├── models/        # User.js, Task.js (implemented)
│   ├── routes/        # authRoutes.js, taskRoutes.js, profileRoutes.js
│   ├── services/      # authService.js, taskService.js, attachmentStorage.js, profileService.js
│   ├── validators/    # authValidator.js, taskValidator.js, profileValidator.js
│   ├── utils/         # AppError.js, token.js
│   ├── app.js         # Express app, /api/health, route mounting
│   └── server.js      # DB startup check + HTTP listener
├── tests/             # smoke, auth/task/profile/attachment integration, validator units
├── uploads/           # runtime task attachments (ignored by git; auto-created)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Request flow (auth, tasks, and profile are implemented and consumed by the app):

```
request -> routes -> middleware/validators -> controllers -> services -> models -> MySQL
                \-> errorMiddleware on failure
```

Why each folder exists:

- **config/** - environment parsing and the MySQL pool factory.
- **routes/** - URL definitions only; no business logic.
- **validators/** - input rules, keeping controllers small.
- **controllers/** - translate HTTP in/out, delegate to services.
- **services/** - reusable business rules, independent of Express.
- **models/** - table definitions and data access.
- **middleware/** - cross-cutting concerns (auth, upload parsing, errors).
- **utils/** - logging, response formatting, helpers.
- **tests/** - unit and integration tests.

## database

```
database/
├── migrations/        # 001_create_users.sql, 002_create_tasks.sql, 003_create_notifications.sql, 004_add_task_attachment.sql
├── seeds/             # seed.sql (empty by design)
├── schema/            # schema.sql (executable consolidated schema)
└── README.md
```

- **migrations/** - ordered, additive schema changes; applied locally.
- **seeds/** - optional development data; currently empty on purpose.
- **schema/** - executable consolidated reference of the current schema.

## documentation

```
documentation/
├── project-overview.md
├── folder-structure.md
├── development-roadmap.md
├── demo-script.md          # Final presentation walkthrough
├── testing-checklist.md    # Automated and device test checklist
└── screenshots/            # UI screenshots of every app screen
    ├── 01-login.png
    ├── 02-register.png
    ├── 03-home.png
    ├── 04-history.png
    ├── 05-create-task.png
    ├── 06-task-detail.png
    ├── 07-edit-task.png
    ├── 08-profile.png
    ├── 09-edit-profile.png
    ├── 10-change-password.png
    └── README.md           # Screenshot catalog + capture details
```
