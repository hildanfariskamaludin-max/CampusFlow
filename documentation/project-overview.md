# CampusFlow - Project Overview

## 1. What CampusFlow is

CampusFlow is a student academic task manager. Students sign in, record their
academic tasks (subject, date, time, notes), and review them on their phone.
This repository is the **initial scaffolding** of the project: structure,
configuration, and documentation only. No feature is implemented yet.

## 2. Scope of the current stage

Included:

- Expo / React Native workspace for the mobile app
- Express / Node.js workspace for the REST API
- MySQL migration, seed, and schema placeholders
- Theme tokens (colors, typography, spacing)
- Folder skeletons, navigation/store/service placeholders
- Documentation and environment templates

Explicitly excluded for now:

- UI screens, login, registration, authentication, CRUD
- API endpoints and business logic
- Redux reducers, thunks, and state logic
- Database creation, connection, and seed data

## 3. Architecture

```
┌──────────────────────────┐
│   CampusFlow (Expo)      │  React Native + Expo Go
│  React Navigation        │
│  Redux Toolkit           │
│  Axios service layer     │
└───────────┬──────────────┘
            │ HTTPS / JSON (REST)
┌───────────▼──────────────┐
│   backend (Express)      │  Routes -> Validators -> Controllers -> Services
│   Models / Middleware    │
└───────────┬──────────────┘
            │ mysql2 (TCP)
┌───────────▼──────────────┐
│   MySQL                  │  users, tasks
└──────────────────────────┘
```

The three parts are independent projects in one repository. Each has its own
dependencies, scripts, and environment file. The frontend never touches MySQL
directly; it only talks to the backend REST API.

### Frontend responsibilities

- Presentation and navigation
- Client-side state (Redux Toolkit)
- Consuming the REST API through `src/services/api.js`
- Mobile-only concerns: safe areas, touch targets, Expo Go compatibility

### Backend responsibilities

- HTTP routing and request validation
- Authentication and authorisation
- Business rules (task ownership, field validation)
- Persistence through the MySQL data layer
- Consistent JSON responses and error handling

### Database responsibilities

- Durable storage of users and tasks
- Enforcing the one-to-many relationship (`users` -> `tasks`)
- Uniqueness of `email` and `student_id`
- Timestamps for auditing

## 4. Technology stack

| Layer     | Technology                                   |
| --------- | -------------------------------------------- |
| Frontend  | React Native, Expo (managed), Expo Go        |
| Frontend  | React Navigation, Redux Toolkit, Axios       |
| Backend   | Node.js, Express.js, ES modules              |
| Database  | MySQL (`mysql2` driver, not connected yet)    |
| Language  | JavaScript everywhere (no TypeScript)        |

## 5. Design system

| Token        | Value     |
| ------------ | --------- |
| Primary      | `#172B4D` |
| Secondary    | `#315B91` |
| Light Blue   | `#EAF1FA` |
| Background   | `#F7F8FA` |
| White        | `#FFFFFF` |

Purple and violet tones are intentionally excluded from the palette.

## 6. Guiding principles

1. **Separation of concerns** - three independent projects, clear boundaries.
2. **Feature-first frontend** - code grouped by domain (`auth`, `tasks`, `profile`).
3. **Layered backend** - routes, validators, controllers, services, models.
4. **No secrets in version control** - `.env` files stay local; examples only.
5. **Incremental delivery** - each stage is runnable before the next begins.
