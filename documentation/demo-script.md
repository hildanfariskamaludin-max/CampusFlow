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

Known limitations to state honestly if asked: registration and Change Password
are UI previews; profile edits, avatar, and the demo session reset on reload;
tasks persist with AsyncStorage; backend and database are not connected.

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
- **Backend question:** explain that the UAS prototype stores tasks locally and
  that the Express/MySQL scaffolding is prepared for the next stage.

## Closing talk track

- CampusFlow covers the main student task flow locally: create, view, edit,
  finish, review, delete, and manage a profile.
- Reminders and avatar selection use native capabilities in Expo Go, while the
  web preview provides a safe visual fallback.
- Automated checks pass: strict TypeScript, `expo-doctor` 20/20, and web/Android
  exports.
- Next steps: connect the REST API and MySQL database, replace the demo session
  with real authentication, persist profile data, and optionally build an APK.

## Quick Q&A

| Question | Short answer |
| --- | --- |
| Why does any email/password work? | Login is a local demo session; real authentication belongs to the planned backend stage. |
| Why do profile changes reset? | Only tasks are persisted with AsyncStorage right now. Profile, avatar, and session are in-memory Redux state. |
| Why is there no backend? | The proposal scopes the UAS prototype to local storage; backend and database integration are future work. |
| Why do notifications fail on web? | They use `expo-notifications`, which is a native capability; use Expo Go on Android for the reminder demo. |
| Is there an APK? | Not yet; the primary target is Expo Go. An APK/EAS build is an optional next step. |
