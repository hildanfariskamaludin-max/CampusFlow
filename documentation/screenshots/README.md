# CampusFlow Screenshots

UI screenshots for the CampusFlow Expo React Native app. They are embedded in the
root [`README.md`](../../README.md) and the app [`README.md`](../../CampusFlow/README.md).

## Capture details

- Source: `expo export --platform web` static build (Expo SDK 58 / Expo Router)
- Viewport: **390 × 844** CSS pixels, device scale factor **2** (780 × 1688 PNG)
- Browser: headless Google Chrome driven through the DevTools Protocol
- Session: local demo login (`aulia@student.umm.ac.id` / `campusflow`)
- Fonts and screen transitions were allowed to settle before each capture

The screenshots use the web build for automation, but the same screens and layout
run in Expo Go on Android and iOS. Local task notifications are scheduled in
Expo Go; the web preview can display the reminder control but cannot fire a
notification. Android/Expo Go device screenshots can be added after the manual
checklist in [`../testing-checklist.md`](../testing-checklist.md) passes.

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

1. Login uses any valid email and a 6+ character password to open a local session.
2. Home shows active tasks only, with a due-today summary.
3. Finishing a task from Task Detail moves it to History.
4. History shows finished tasks and allows deleting them.
5. Profile is opened from the avatar on Home (not from the bottom tabs).
6. Edit Profile can take a photo or pick one from the gallery, preview it, and
   save it as the local avatar.
7. Create/Edit Task can set a local reminder three days before, two days before,
   one day before, or one hour before the deadline. New tasks default to **H-3**;
   Task Detail shows the selected reminder.
