# CampusFlow Demo Script

Short walkthrough for the UAS final presentation (about 8-10 minutes). The
primary target is Expo Go on Android with the Express + MySQL backend running;
the web preview is a fallback.

## Before the demo

- Start MySQL 8 locally.
- From `backend/`, make sure `.env` is configured, then run `npm start` (or
  `npm run dev`). Confirm `http://localhost:5000/api/health` reports the database
  as connected.
- Put the phone and laptop on the same Wi-Fi network and allow port `5000`
  through the firewall.
- From `CampusFlow/`, run `npm install` once, then `npm start`.
- Scan the QR code with Expo Go, or open the displayed `exp://<LAN-IP>:8081`
  URL manually if the camera scanner fails. The app derives
  `http://<LAN-IP>:5000/api` from the Expo dev host; if that fails, copy
  `CampusFlow/.env.example` to `.env`, set `EXPO_PUBLIC_API_URL` to your
  computer's LAN IP, and restart Expo.
- Prepare a demo account (for example `campusflow.demo@gmail.com` with a 6+
  character password) or register a fresh one at the start of the demo. Nothing
  is seeded automatically; each account starts with an empty task list.
- Optional notification setup: about an hour before presenting, log in, create
  a task whose deadline is 1 hour after the demo starts and choose **1 hour
  before**. The notification should arrive around the time of the demo.
- Web fallback: with the backend running, run `npm run web` and open
  `http://localhost:8081`. Reminders cannot fire in the browser.
- Keep the phone/emulator near the laptop so the backend logs can be shown if
  asked.

Things to state honestly if asked: avatars are saved per account on the device
only (not uploaded); the web preview cannot schedule native notifications; manual
Android/Expo Go verification may still be in progress; an APK is optional and
not built yet.

## Demo flow

| # | Step | What to show | Expected result | Time |
| --- | --- | --- | --- | --- |
| 1 | Register/Login | Try empty or short input, then register a fresh account with full name, Gmail, and matching 6+ character password (leave NIM blank). Or log in with the prepared account. | Validation appears for bad input; successful register/login goes through the API and opens Home with the account's first name. Duplicate email shows an inline error. | 1 min |
| 2 | Home | Point out active tasks (empty state on a new account), the due-today summary, Create/History tabs, and avatar shortcut. | Home shows only active tasks from MySQL; the due-today counter matches. | 45 sec |
| 3 | Create Task | Open Create, fill Subject, Date, Time, Notes, and choose a reminder (default H-3), then save. | The new task is saved to MySQL and appears on Home; the local reminder is scheduled if in the future and permitted. | 1.5 min |
| 4 | Detail and Edit | Open the new task, show its fields, tap Edit, change the subject/notes/reminder, then save. | Detail shows the updated values; the old reminder is cancelled and the new choice scheduled. | 1 min |
| 5 | Finish and History | Tap Finish on Task Detail, confirm, then open History and show the task. Optionally create a second task to show it stays on Home, then delete the finished task from History and confirm. | The task leaves Home, appears in History, and delete removes only that finished task from MySQL. | 1 min |
| 6 | Profile and avatar | Tap the Home avatar, open Edit Profile, change name and NIM (or email), pick a photo from gallery/camera, and save. | Profile shows the MySQL-backed changes; the photo is saved locally for this account and survives restart. Duplicate email/NIM shows an inline error. | 1 min |
| 7 | Change Password | Open Change Password; first try a wrong current password or mismatched new password, then enter a valid new password. | Errors appear inline; success dialog appears; the current session stays signed in. | 1 min |
| 8 | Logout and re-login | Return to Profile and tap Logout. Try logging in with the old password, then with the new password. | Logout returns to Login and cancels local reminders; old password is rejected; new password opens Home with tasks/profile from MySQL. | 45 sec |
| 9 | Reminder (optional) | If the pre-scheduled notification arrives, show it and tap it. Otherwise show the reminder choices and explain reschedule/cancel. | Tapping a notification opens the matching Task Detail; web cannot fire notifications. | 1 min |
| 10 | Persistence | Force-close and reopen Expo Go (or reload the web page) while signed in. | The saved session restores; active/finished tasks come from MySQL; profile fields and the local avatar persist. | 30 sec |
| 11 | Web preview (optional) | Show `npm run web` with the backend running and the HTML date/time inputs. | The same account can sign in and manage tasks/profile in the browser; notification controls degrade safely. | 30 sec |

## Contingency plan

- **QR code will not scan:** type the `exp://<LAN-IP>:8081` URL in Expo Go, or
  run `npx expo start --tunnel` if the network isolates devices.
- **App shows "Unable to reach the CampusFlow server":** confirm the backend is
  running, MySQL is connected (`/api/health`), phone and laptop are on the same
  network, port 5000 is allowed, and `EXPO_PUBLIC_API_URL` is correct; restart
  Expo after changing `.env`.
- **Notification does not appear:** check notification permission, make sure the
  reminder time is not in the past, and check battery optimisation. If it still
  fails, show the reminder setting and explain the limitation; do not claim it
  fired.
- **Camera is unavailable:** choose an image from the gallery; the app handles
  denied permissions without crashing.
- **Demo data is messy:** use a fresh Gmail account or delete finished tasks in
  History; unfinished tasks can only be completed, then deleted from History.
- **Backend question:** the app calls `/api/auth`, `/api/tasks`, and
  `/api/profile` through Axios with a Bearer JWT; `POST /api/auth/logout`
  revokes the active token, while MySQL stores users and tasks. Session, avatar,
  and reminder ids stay on the device.

## Closing talk track

- CampusFlow covers the student task flow end-to-end: register/login, create,
  view, edit, finish, review, delete, and manage profile/password.
- The mobile frontend uses Expo Go native capabilities (camera, gallery, local
  notifications) while the Express + MySQL backend provides durable accounts,
  tasks, ownership rules, and profile data.
- Automated checks pass: strict TypeScript, `expo-doctor` 20/20, web/Android
  exports, backend tests 26/26 with MySQL, and a full-stack browser E2E run.
- Remaining deliverables: manual Android/Expo Go checklist, refreshed
  screenshots, final report/proposal PDF, and an optional APK.

## Quick Q&A

| Question | Short answer |
| --- | --- |
| Why does arbitrary email/password no longer work? | Accounts are verified by `POST /api/auth/login` with bcrypt hashes and return a JWT; invalid credentials return 401 and show an inline error. |
| Where is data stored? | Users, profiles, and tasks live in MySQL via the Express API. The session token, avatar image, and reminder ids are device-local in AsyncStorage/filesystem. |
| Why doesn't the photo sync to another phone? | The approved design keeps avatars local per device/account to avoid file-upload infrastructure; name, email, NIM, and password sync through MySQL. |
| Why do notifications fail on web? | They use `expo-notifications`, which is a native capability; use Expo Go on Android for the reminder demo. |
| Is there an APK? | Not yet; Expo Go is the primary target. An APK/EAS build is optional and pending confirmation. |
