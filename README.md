# Ping — Expo chat demo

Ping is a React Native messaging demo built with Expo. It focuses on native mobile UI, multi-screen navigation, device permissions, local persistence, and the message lifecycle.

## Run it

```sh
npm install
npx expo start
```

Open the project in Expo Go on a device or simulator. Camera and notification behaviour should be tried on a physical device when possible. Android notification permission and photo/camera prompts depend on the Android version and system settings.

## What works

- **Inbox:** contacts are fetched from JSONPlaceholder and cached locally. A loading indicator, error with retry, pull-to-refresh, foreground refresh, and a timestamped stale-data label are included.
- **Navigation:** a React Navigation tab bar and native stack open a conversation with contact data passed through route parameters; the native back gesture returns to the inbox.
- **Messaging:** a keyboard-aware timeline shows incoming and outgoing bubbles, timestamps, sending/sent/failed states, and a retry action. Message text posts to JSONPlaceholder as a demo request; it is not a real chat server and does not deliver to another person.
- **Persistence:** AsyncStorage saves conversation text, drafts, and the last-opened conversation as JSON. The inbox offers a shortcut back to that conversation after restart. A request still marked as sending after a restart is restored as failed so it can be retried.
- **Photos:** the app asks for gallery or camera access only when requested, handles denial/cancellation, and previews a selected image before use. The preview URI is temporary and stays on this device; the demo does not upload photo bytes. After restart the app explains that the local preview expired.
- **Notifications:** a conversation reminder requests permission and schedules a local notification. Tapping it opens that contact’s conversation. A foreground reminder for the conversation already on screen is suppressed.
- **App state:** returning from a long background interval refreshes the inbox and marks stale in-flight sends failed, with retry available.
- **Search and settings:** filter the inbox by contact details, switch compact rows and reminders on or off, and retain both preferences across restarts.
- **Accessibility and platform polish:** controls have spoken labels and hints, important targets meet a 44-point minimum, text uses system scaling, and safe areas/back behavior follow iOS and Android conventions.
- **Duplicate protection:** rapid repeat taps for the same draft are ignored; message IDs remain stable during retry and are sent as idempotency keys.
- **Branding:** Ping has its own 1024px app icon, Android adaptive icon layers, monochrome icon, favicon, and native splash screen. Camera and photo prompts explain why Ping needs access, and microphone access is disabled.

## Data and realtime notes

The inbox and demo message POST use one-time HTTP requests; pull-to-refresh and foreground refresh are the pull-based update strategy. Local notifications are scheduled on-device. A production chat would need an authenticated messaging backend with durable message IDs, upload storage for media, and a push or socket listener for messages arriving while the app is idle. AsyncStorage is used for this educational demo, not for secrets.

## Project layout

- `src/screens/` contains the inbox, profile, and conversation screens.
- `src/navigation/` defines typed stack/tab routes and notification navigation.
- `src/data/` holds typed repository interfaces, API calls, message examples, and AsyncStorage helpers.
- `src/components/` and `src/theme.ts` contain shared mobile UI and styling.
- `src/preferences/` holds device-persisted inbox and notification preferences.
- `src/notifications.ts` contains the local reminder and tap-routing behaviour.

## Rubric walk-through

1. **Mobile fundamentals:** React Native `View`, `Text`, `Pressable`, `FlatList`, `TextInput`, `KeyboardAvoidingView`, and `AppState` are used throughout.
2. **Navigation:** tabs and a native stack provide separate screens, route data, and native back behaviour.
3. **Data:** the inbox has loading/error/retry states; AsyncStorage stores JSON messages, drafts, and last-opened state.
4. **Message lifecycle:** the composer stays above the keyboard and outgoing messages expose sending, sent, failed, and retry states.
5. **Device features:** camera and media-library permission flows include denial recovery, preview, and the temporary-URI limitation.
6. **Notifications and failures:** a local reminder routes to a conversation, duplicate foreground alerts are suppressed, and failed sends can be retried.

For a criterion-by-criterion review and the demo limitations, see [RUBRIC_CHECKLIST.md](./RUBRIC_CHECKLIST.md).
