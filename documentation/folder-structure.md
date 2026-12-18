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
│   ├── _layout.tsx    # Redux provider, auth redirect, notification listener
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
│   │   ├── common/    # Shared presentational components
│   │   ├── buttons/   # Button variants
│   │   ├── inputs/    # Text and date/time inputs
│   │   └── cards/     # Task card
│   ├── features/
│   │   ├── auth/
│   │   │   ├── screens/
│   │   │   └── components/
│   │   ├── tasks/
│   │   │   ├── screens/
│   │   │   ├── components/   # TaskForm, ReminderPicker
│   │   │   └── services/
│   │   └── profile/
│   │       ├── screens/
│   │       └── components/   # PhotoPickerDialog
│   ├── services/      # API client + local notification service
│   ├── store/         # Redux Toolkit store and slices
│   ├── hooks/         # Reusable custom hooks
│   ├── constants/     # Routes, demo data, reminder options
│   ├── types/         # Shared domain models and icon names
│   ├── utils/         # Date, reminder, formatting, validation helpers
│   └── theme/         # Colors, typography, spacing, radius, shadows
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
- **services/** - HTTP endpoint maps and native notification scheduling.
- **store/** - Redux Toolkit setup; `slices/` mirrors the feature domains, and
  `taskPersistence.ts` saves tasks/reminder ids to AsyncStorage.
- **hooks/** - shared behaviour such as status-bar styling and typed Redux hooks.
- **constants/** - route names, demo data, and reminder options.
- **types/** - domain models shared by screens, slices, and services.
- **utils/** - formatting, validation, and date/reminder helpers with no React dependency.
- **theme/** - single source of truth for visual tokens.

## backend

```
backend/
├── src/
│   ├── config/        # environment.js, database.js (lazy MySQL pool)
│   ├── controllers/   # authController.js, taskController.js; profile placeholders
│   ├── middleware/    # authMiddleware.js (JWT), errorMiddleware.js
│   ├── models/        # User.js, Task.js (implemented)
│   ├── routes/        # authRoutes.js, taskRoutes.js; profile router (empty)
│   ├── services/      # authService.js, taskService.js; profile placeholders
│   ├── validators/    # authValidator.js, taskValidator.js; profile placeholders
│   ├── utils/         # AppError.js, token.js
│   ├── app.js         # Express app, /api/health, route mounting
│   └── server.js      # DB startup check + HTTP listener
├── tests/             # smoke, auth/task integration, validator unit tests
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Request flow (auth and tasks are implemented; profile follows the same path later):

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
- **middleware/** - cross-cutting concerns (auth, errors).
- **utils/** - logging, response formatting, helpers.
- **tests/** - unit and integration tests.

## database

```
database/
├── migrations/        # 001_create_users.sql, 002_create_tasks.sql
├── seeds/             # seed.sql (empty by design)
├── schema/            # campusflow_schema.sql (executable consolidated schema)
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
