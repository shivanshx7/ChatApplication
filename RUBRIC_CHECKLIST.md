# Mobile Application Evaluation Rubric: Ping Review

This checklist maps the current project to the six evaluation criteria in the supplied rubric. It describes visible evidence and calls out the demo's limits so the app can be presented accurately.

| Criterion | Evidence in Ping | Demo limitation to disclose |
|---|---|---|
| Mobile fundamentals and native UI | Screens use React Native `View`, `Text`, `Pressable`, `FlatList`, and `TextInput`. AppState handling refreshes the inbox and recovers stale sends. | Verify camera, system permission prompts, keyboard, and background/foreground behaviour on a device or simulator. |
| Screens and navigation | Native stack and bottom tabs separate the inbox, settings, and conversation. Contact data passes through route params; native back returns to the inbox. Notification taps also open the selected conversation. | The demo has one conversation screen rather than a full multi-user messaging service. |
| Remote data and local persistence | The inbox fetches contacts and exposes loading, error, retry, refresh, and stale-cache states. `FlatList` renders contacts. AsyncStorage stores JSON messages, drafts, preferences, and the last-opened contact. | JSONPlaceholder supplies sample contacts and accepts test posts; it is not Ping's backend, and posts do not reach another person. |
| Real-time UX and action lifecycle | Incoming and outgoing bubbles wrap long text; the composer avoids the keyboard. Messages display sending/sent/failed/retry states. README describes pull refresh versus push/socket delivery. | There is no live socket or incoming remote message stream; refresh is pull based. |
| Hardware, permissions, and media | Camera and photo library access are requested on demand with explanatory system prompt text. Denial, settings recovery, cancellation, preview, replacement, and removal are handled. The app labels local photo references and drops the temporary URI on restart. | Photo bytes are never uploaded or shared. Try these flows on a physical device for realistic permission behaviour. |
| Notifications, app state, and failure paths | A user can schedule a local reminder from a conversation; tapping it routes back to that conversation. Foreground reminders for the active chat are suppressed. Failed sends can be retried, and stale in-flight sends recover after returning to the app. | Notifications are local reminders, not push alerts from a server. Device notification settings can still suppress delivery. |

## Suggested walkthrough

1. Launch the app and show the contact loading state, then the inbox.
2. Pull to refresh, search for a contact, and open a conversation.
3. Send a message and show its delivery status; disable network access to demonstrate failure and retry.
4. Leave a draft, open and close the app, then restore the last conversation and draft.
5. Choose a photo or take one, show the preview, then replace or remove it before sending.
6. Schedule a reminder, navigate away, and tap the notification to return to that chat.
7. Open **You** to change compact rows and message reminders; restart and show the saved preferences.

## Build checks

The project uses Expo SDK 58 with TypeScript. Run `npm install`, then `npx expo start`. The local handoff should also be checked with `npx tsc --noEmit` and `npx expo export --platform ios` / `npx expo export --platform android`. Native camera, notification, safe-area, and back behaviour requires a device or simulator check in addition to bundle export.
