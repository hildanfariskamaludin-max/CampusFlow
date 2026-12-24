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
| Backend tests (auth, tasks, attachments, logout, profile, validators, health, smoke) | `npm test` | PASS - 26/26 |
| Web E2E full-stack flow (browser against web export + live MySQL API) | local harness | PASS |

Notes:

- `expo export` writes to `dist/` by default. Use `--output-dir <path>` to keep
  build output outside the repository.
- Backend tests require MySQL running and `backend/.env` configured. They verify
  the Express smoke test, health check, register/login/me against MySQL, duplicate
  and invalid input handling, JWT protection, validator rules, task CRUD, status
  filtering, finish/delete rules, per-user task isolation, profile read/update,
  uniqueness checks, and password change.
- The web E2E run registered a new account, created/edited/finished a task,
  deleted it from History, updated profile fields (name/email/NIM), changed the
  password, logged out/in with the new credentials, confirmed session restore on
  reload, confirmed the old password is rejected, and verified a local avatar
  data URI persisted across reload. The temporary browser harness is kept outside
  the repository.
- Automated checks cover web/API behavior; native notifications, camera, gallery,
  and the Expo Go layout still require the manual device checks below.

## 2. Manual checks on Android with Expo Go (pending)

Prerequisites:

1. Start MySQL and the backend (`cd backend`, then `npm start`); confirm
   `http://localhost:5000/api/health` reports the database as connected.
2. Put the phone and computer on the same Wi-Fi network (firewall allows port
   `5000`).
3. From `CampusFlow/`, run `npm start` and scan the QR code with Expo Go. If API
   auto-detection fails, copy `.env.example` to `.env`, set
   `EXPO_PUBLIC_API_URL=http://<computer-LAN-IP>:5000/api`, and restart Expo.
4. Have a test Gmail address ready (or register one during the demo).

Mark each item when it passes.

| # | Scenario | Expected result | Status |
| --- | --- | --- | --- |
| 1 | App launch | Expo Go opens CampusFlow; with no saved session it shows the Login screen without a red error screen. | [ ] |
| 2 | Login validation/errors | Empty/invalid email or a password shorter than 6 characters shows local validation; wrong credentials show the API error banner. | [ ] |
| 3 | Login success | A registered email and correct password open Home; greeting shows the account's first name. | [ ] |
| 4 | Register account | Register validates fields (Gmail only, password 6-72, matching confirmation), creates the account in MySQL, and auto-signs in. Duplicate email shows a 409 error. NIM is optional at registration. | [ ] |
| 5 | Home | Active tasks from MySQL appear, the due-today summary is correct, and the avatar opens Profile. | [ ] |
| 6 | Create Task | Subject, date, and time are required; notes and reminder are saved to MySQL; the new task appears on Home after returning. | [ ] |
| 7 | Task Detail | Subject, deadline, reminder, and notes match the saved task; loading is shown if deep-linked while tasks load. | [ ] |
| 8 | Edit Task | Changes to subject, date/time, notes, and reminder save to MySQL and are visible on Detail. | [ ] |
| 9 | Finish Task | Finish moves the task out of Home and into History; it stays after app restart. | [ ] |
| 10 | Delete from History | Delete asks for confirmation, removes only that finished task from MySQL, and keeps other tasks intact. Active tasks cannot be deleted from History. | [ ] |
| 11 | Session/task persistence | Force-close and reopen the app; the saved session restores without re-login and active/finished tasks are reloaded from MySQL. | [ ] |
| 12 | Edit Profile | Name, email, and NIM can be changed, are saved to MySQL, and persist after re-login. Duplicate email/NIM shows the API error inline and keeps the form open. | [ ] |
| 13 | Avatar | Camera/gallery options work, permission denial is handled, and the photo is saved locally for this account. It persists after app restart and stays separate per account; nothing is uploaded. | [ ] |
| 14 | Change Password | Empty, short, >72, same-as-current, and mismatched passwords show validation; wrong current password shows an inline error. A valid change shows the success dialog, the next login uses the new password, the old password fails, and the current session stays signed in. | [ ] |
| 15 | Logout | Logout returns to Login, clears the saved session/profile/tasks, cancels local reminders, and the main tabs are no longer accessible. | [ ] |
| 16 | Reminder scheduling | H-3 (default), H-2, H-1, and H-1 hour choices schedule a local notification; No reminder schedules nothing; past reminder times are skipped without blocking save. | [ ] |
| 17 | Notification tap | Tapping a reminder opens the matching task detail. | [ ] |
| 18 | Reschedule/cancel | Editing a task cancels the old reminder and schedules the new one; finishing or deleting cancels the pending reminder. | [ ] |
| 19 | Permission denial/offline | Denying notification/camera/gallery permission keeps the app usable and still saves the task/profile where possible. Stopping the backend shows inline task error + Retry (Home/History) or form error without crashing. | [ ] |
| 20 | Web preview | `npm run web` at `http://localhost:8081` with the backend running completes the same auth/task/profile flow in the browser; HTML date/time inputs work; local notification controls degrade safely. | [ ] |
| 21 | Layout | The main screens remain readable at small (360 x 640) and common (390 x 844) mobile sizes without clipped labels. | [ ] |

## 3. Known limitations during testing

- Avatars are saved per account on the device only (approved approach); they do
  not follow the account to another device.
- The web preview cannot schedule native notifications.
- Manual Android/Expo Go verification of native notifications, camera, and
  gallery is still pending because it requires a physical device/emulator.
- There is no APK yet; the primary target is Expo Go. APK build method is pending
  confirmation.
- Local `backend/.env` credentials and JWT secret are not committed; backend
  endpoints require the API to be running.

## 4. Sign-off

| Field | Value |
| --- | --- |
| Tester | |
| Device and Android version | |
| Expo Go version | |
| Test date | |
| Result | |
| Notes | |
