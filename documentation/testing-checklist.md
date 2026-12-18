# CampusFlow Testing Checklist

This checklist separates automated checks that run on a computer from manual
checks that must be performed on an Android device or emulator with Expo Go.

Last automated run: **18 December 2026**.

## 1. Automated checks (completed)

Run the frontend commands from `CampusFlow/` and the backend command from
`backend/`.

| Check | Command | Result |
| --- | --- | --- |
| Strict TypeScript | `npm run typecheck` | PASS |
| Expo project health | `npx expo-doctor` | PASS - 20/20 |
| Web bundle | `npx expo export --platform web` | PASS |
| Android bundle | `npx expo export --platform android` | PASS |
| Expo configuration | `npx expo config --type public` | PASS |
| Backend tests (auth, tasks, profile, validators, health, smoke) | `npm test` | PASS - 20/20 |

Notes:

- `expo export` writes to `dist/` by default. Use `--output-dir <path>` to keep
  build output outside the repository.
- Backend tests require MySQL running and `backend/.env` configured. They verify
  the Express smoke test, health check, register/login/me against MySQL, duplicate
  and invalid input handling, JWT protection, validator rules, task CRUD, status
  filtering, finish/delete rules, per-user task isolation, profile read/update,
  uniqueness checks, and password change.
- The frontend has not been wired to the backend API yet; frontend manual checks
  still exercise the local demo session.

## 2. Manual checks on Android with Expo Go (pending)

Start the app with `npm start` from `CampusFlow/`, then scan the QR code with
Expo Go. Mark each item when it passes.

| # | Scenario | Expected result | Status |
| --- | --- | --- | --- |
| 1 | App launch | Expo Go opens CampusFlow and shows the Login screen without a red error screen. | [ ] |
| 2 | Login validation | Empty/invalid email or a password shorter than 6 characters shows a validation message. | [ ] |
| 3 | Login success | A valid email and 6+ character password open the Home screen. | [ ] |
| 4 | Register preview | Register validates its fields and returns to Login; it does not create a persistent account. | [ ] |
| 5 | Home | Active tasks appear, the due-today summary is correct, and the avatar opens Profile. | [ ] |
| 6 | Create Task | Subject, date, and time are required; notes and reminder are saved; the new task appears on Home. | [ ] |
| 7 | Task Detail | Subject, deadline, reminder, and notes match the saved task. | [ ] |
| 8 | Edit Task | Changes to subject, date/time, notes, and reminder are saved and visible. | [ ] |
| 9 | Finish Task | Finish moves the task out of Home and into History. | [ ] |
| 10 | Delete from History | Delete asks for confirmation, removes the task, and keeps other tasks intact. | [ ] |
| 11 | Task persistence | Force-close and reopen the app; active and finished tasks are restored. | [ ] |
| 12 | Edit Profile | Name, email, and student ID can be changed and are shown during the session. | [ ] |
| 13 | Avatar | Camera and gallery options work, permission denial is handled, and the preview/save flow does not crash. | [ ] |
| 14 | Change Password | Empty, short, and mismatched passwords show validation; a valid form shows the success state. | [ ] |
| 15 | Logout | Logout returns to Login and the main tabs are no longer accessible. | [ ] |
| 16 | Reminder scheduling | H-3, H-2, H-1, and H-1 hour choices schedule a local notification; No reminder schedules nothing. | [ ] |
| 17 | Notification tap | Tapping a reminder opens the matching task detail. | [ ] |
| 18 | Reschedule/cancel | Editing a task reschedules its reminder; finishing or deleting it cancels the pending reminder. | [ ] |
| 19 | Permission denial | Denying notification, camera, or gallery permission keeps the app usable and still saves the task/profile change where possible. | [ ] |
| 20 | Web preview | `npm run web` loads at `http://localhost:8081`; HTML date/time inputs work and notification controls degrade safely. | [ ] |
| 21 | Layout | The main screens remain readable at small (360 x 640) and common (390 x 844) mobile sizes without clipped labels. | [ ] |

## 3. Known limitations during testing

- Login is a local demo session; credentials are not verified or stored.
- Registration and Change Password are UI previews and do not persist data.
- Profile edits, avatar, and the demo session reset after an app reload; only
  tasks are persisted with AsyncStorage.
- Backend auth, task, and profile APIs plus the local MySQL schema are
  implemented and tested, but the frontend does not call the API yet.
- The web preview cannot schedule native notifications.
- There is no APK yet; the primary target is Expo Go.

## 4. Sign-off

| Field | Value |
| --- | --- |
| Tester | |
| Device and Android version | |
| Expo Go version | |
| Test date | |
| Result | |
| Notes | |
