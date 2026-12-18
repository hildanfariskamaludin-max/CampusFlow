# CampusFlow Screenshots

UI screenshots for the CampusFlow Expo React Native app. They are embedded in the
root [`README.md`](../../README.md) and the app [`README.md`](../../CampusFlow/README.md).

## Capture details

- Source: `expo export --platform web` static build (Expo SDK 58 / Expo Router)
- Viewport: **390 × 844** CSS pixels, device scale factor **2** (780 × 1688 PNG)
- Browser: headless Google Chrome driven through the DevTools Protocol
- Session: refreshed from the integrated full-stack build against the running
  Express + MySQL backend, using a registered demo account (`Aulia Rahma`) with
  three active tasks and two finished tasks seeded for the capture; profile
  initials are shown (the local avatar picker flow is also verified)
- Fonts and screen transitions were allowed to settle before each capture

The screenshots use the web build for automation, but the same screens and layout
run in Expo Go on Android and iOS. The integrated build talks to the Express +
MySQL backend for auth, tasks, and profile; local task notifications are
scheduled in Expo Go, while the web preview can display the reminder control but
cannot fire a notification. Android/Expo Go device screenshots can be added
after the manual checklist in [`../testing-checklist.md`](../testing-checklist.md)
passes.

## Files

| File | Screen | Route |
| --- | --- | --- |
| `01-login.png` | Login | `/login` |
| `02-register.png` | Register | `/register` |
| `03-home.png` | Home / task list | `/` |
| `04-history.png` | History | `/history` |
| `05-create-task.png` | Create Task | `/add` |
| `06-task-detail.png` | Task Detail | `/tasks/[taskId]` |
| `07-edit-task.png` | Edit Task | `/tasks/[taskId]/edit` |
| `08-profile.png` | Profile | `/profile` |
| `09-edit-profile.png` | Edit Profile | `/profile/edit` |
| `10-change-password.png` | Change Password | `/profile/change-password` |

## Flow shown

1. Register creates a MySQL account (Gmail + 6-72 character password) and Login
   verifies credentials through the API; the session is persisted on-device.
2. Home shows the signed-in account's active tasks only, with a due-today
   summary.
3. Finishing a task from Task Detail moves it to History; delete is available
   only for finished tasks.
4. History shows finished tasks loaded from the API.
5. Profile is opened from the avatar on Home (not from the bottom tabs).
6. Edit Profile updates name/email/NIM in MySQL and saves the photo locally per
   account (camera/gallery on mobile, data URI on web).
7. Create/Edit Task can set a local reminder three days before, two days before,
   one day before, or one hour before the deadline. New tasks default to **H-3**;
   Task Detail shows the selected reminder. Reminder ids stay device-side.
