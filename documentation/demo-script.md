# CampusFlow Demo Script

Short walkthrough for the UAS final presentation (about 8-10 minutes). The
primary target is Expo Go on Android; the web preview is a fallback.

## Before the demo

- Put the phone and laptop on the same Wi-Fi network.
- From `CampusFlow/`, run `npm install` once, then `npm start`.
- Scan the QR code with Expo Go, or open the displayed `exp://<LAN-IP>:8081`
  URL manually if the camera scanner fails.
- If the app opens on Home from an earlier session, log out first so the demo
  starts on Login.
- Demo login: any valid email plus a password of 6+ characters, for example
  `aulia@student.umm.ac.id` / `campusflow`.
- Optional notification setup: about an hour before presenting, create a task
  whose deadline is 1 hour after the demo starts and choose **1 hour before**.
  The notification should arrive around the time of the demo.
- Web fallback: run `npm run web` and open `http://localhost:8081`. Reminders
  cannot fire in the browser.
- Optional backend check: start MySQL and run the backend (`npm start` from
  `backend/`), then open `http://localhost:5000/api/health`. The mobile demo still
  uses local demo data because the app is not wired to the API yet.

Known limitations to state honestly if asked: registration and Change Password
in the app remain UI previews; profile edits, avatar, and the demo session reset
on reload; tasks persist with AsyncStorage. The backend now has a working
Express + MySQL auth API (register/login/me) with tests, but the app is not
connected to it and task/profile endpoints are still pending.

## Demo flow

| # | Step | What to show | Expected result | Time |
| --- | --- | --- | --- | --- |
| 1 | Login | Try empty or short input, then log in with a valid email and 6+ character password. | Validation appears, then Home opens with a local demo session. | 30 sec |
| 2 | Home | Point out active tasks, the due-today summary, the Create and History tabs, and the avatar shortcut. | Seeded active tasks appear and only active tasks are listed. | 45 sec |
| 3 | Create Task | Open Create, fill Subject, Date, Time, Notes, and choose a reminder (default H-3), then save. | The new task appears on Home and opens correctly later. | 1.5 min |
| 4 | Detail and Edit | Open the new task, show its fields, tap Edit, change the subject or notes and reminder, then save. | Detail shows the updated values and the reminder choice. | 1 min |
| 5 | Finish and History | Tap Finish on Task Detail, open History, then delete an older finished task and confirm. | The task leaves Home, appears in History, and delete removes only the confirmed task. | 1 min |
| 6 | Profile and avatar | Tap the Home avatar, open Edit Profile, change the name, pick a photo from gallery or camera, and save. | Profile shows the change during the session; nothing is uploaded. | 1 min |
| 7 | Change Password | Open Change Password and show an invalid mismatch, then a valid submission. | Validation works and the preview success state appears. | 30 sec |
| 8 | Logout | Return to Profile and tap Logout. | The app returns to Login and the main tabs are no longer accessible. | 15 sec |
| 9 | Reminder (optional) | If the pre-scheduled notification arrives, show it and tap it. Otherwise show the reminder choices and explain reschedule/cancel. | Tapping a notification opens the matching Task Detail; web cannot fire notifications. | 1 min |
| 10 | Persistence | Force-close and reopen the app, then log in again if needed. | Tasks are restored from AsyncStorage; profile, avatar, and session are reset. | 30 sec |
| 11 | Web preview (optional) | Show `npm run web` and the HTML date/time inputs. | The same screens load in the browser; notification controls degrade safely. | 30 sec |

## Contingency plan

- **QR code will not scan:** type the `exp://<LAN-IP>:8081` URL in Expo Go, or
  run `npx expo start --tunnel` if the network isolates devices.
- **Notification does not appear:** check notification permission, make sure the
  reminder time is not in the past, and check battery optimisation. If it still
  fails, show the reminder setting and explain the limitation; do not claim it
  fired.
- **Camera is unavailable:** choose an image from the gallery; the app handles
  denied permissions without crashing.
- **Demo data is messy:** finish or delete demo tasks first. The seeded demo
  tasks appear only on a first launch with no saved tasks.
- **Backend question:** explain that the app still stores tasks locally, while
  the Express/MySQL backend already has a tested auth API; task/profile endpoints
  and frontend wiring are the next backend stage.

## Closing talk track

- CampusFlow covers the main student task flow locally: create, view, edit,
  finish, review, delete, and manage a profile.
- Reminders and avatar selection use native capabilities in Expo Go, while the
  web preview provides a safe visual fallback.
- Automated checks pass: strict TypeScript, `expo-doctor` 20/20, web/Android
  exports, and backend tests 9/9 with MySQL.
- Next steps: finish task/profile endpoints, connect the app to the existing
  Express + MySQL backend, persist profile data, and optionally build an APK.

## Quick Q&A

| Question | Short answer |
| --- | --- |
| Why does any email/password work? | The app still uses a local demo session. Backend register/login/me with bcrypt + JWT is implemented and tested; wiring it into the app is the next stage. |
| Why do profile changes reset? | Only tasks are persisted with AsyncStorage right now. Profile, avatar, and session are in-memory Redux state. |
| Is there a backend? | Yes: Express + MySQL with working `/api/health` and `/api/auth` endpoints plus 9 passing tests. Task/profile endpoints and frontend wiring are still planned. |
| Why do notifications fail on web? | They use `expo-notifications`, which is a native capability; use Expo Go on Android for the reminder demo. |
| Is there an APK? | Not yet; the primary target is Expo Go. An APK/EAS build is an optional next step. |
