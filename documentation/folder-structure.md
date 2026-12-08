# Folder Structure

## Root

```
UAS-Mobile-MultiPlatform/
├── CampusFlow/        # Expo React Native mobile app
├── backend/           # Express REST API
├── database/          # MySQL migrations, seeds, schema
├── documentation/     # Project documentation
├── README.md
├── .gitignore
└── .env.example
```

The backend and database are **siblings** of the mobile app, not children of it.

## CampusFlow (mobile app)

```
CampusFlow/
├── assets/
│   ├── images/        # Splash and general images
│   ├── icons/         # App icon, adaptive icon, favicon
│   └── fonts/         # Custom font files (empty for now)
├── src/
│   ├── components/
│   │   ├── common/    # Shared presentational components
│   │   ├── buttons/   # Button variants
│   │   ├── inputs/    # Text input variants
│   │   └── cards/     # Card variants
│   ├── features/
│   │   ├── auth/
│   │   │   ├── screens/
│   │   │   └── components/
│   │   ├── tasks/
│   │   │   ├── screens/
│   │   │   ├── components/
│   │   │   └── services/
│   │   └── profile/
│   │       ├── screens/
│   │       └── components/
│   ├── navigation/    # RootNavigator, AuthNavigator, MainNavigator
│   ├── services/      # api.js + auth/task/profile services
│   ├── store/         # Redux Toolkit store and slices
│   ├── hooks/         # Reusable custom hooks
│   ├── constants/     # App-wide constants
│   ├── utils/         # Pure helper functions
│   └── theme/         # colors.js, typography.js, spacing.js
├── App.js             # Temporary entry screen
├── app.json           # Expo configuration
├── babel.config.js
└── package.json
```

Why each folder exists:

- **assets/** - static files bundled by Metro; grouped by type.
- **components/** - design-system building blocks with no business logic.
- **features/** - one folder per domain, colocated screens/components/services.
- **navigation/** - all navigation containers in one place, easy to audit.
- **services/** - the only place that knows about HTTP and endpoints.
- **store/** - Redux Toolkit setup; `slices/` mirrors the feature domains.
- **hooks/** - shared behaviour such as form helpers or keyboard handling.
- **constants/** - route names, storage keys, config values.
- **utils/** - formatting and validation helpers with no React dependency.
- **theme/** - single source of truth for visual tokens.

## backend

```
backend/
├── src/
│   ├── config/        # environment.js, database.js
│   ├── controllers/   # auth, task, profile handlers
│   ├── middleware/    # authMiddleware.js, errorMiddleware.js
│   ├── models/        # User.js, Task.js
│   ├── routes/        # auth, task, profile routers
│   ├── services/      # business logic
│   ├── validators/    # request validation rules
│   ├── utils/         # shared helpers
│   ├── app.js         # Express app assembly
│   └── server.js      # HTTP listener
├── tests/             # API and unit tests
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Request flow once implemented:

```
request -> routes -> validators -> middleware -> controllers -> services -> models -> MySQL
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
├── seeds/             # seed.sql (empty placeholder)
├── schema/            # campusflow_schema.sql (design draft)
└── README.md
```

- **migrations/** - ordered, additive schema changes.
- **seeds/** - optional development data; currently empty on purpose.
- **schema/** - consolidated reference of the final schema.

## documentation

```
documentation/
├── project-overview.md
├── folder-structure.md
├── development-roadmap.md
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
