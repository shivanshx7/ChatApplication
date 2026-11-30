# Chat Application: 20-Phase Plan

This Expo React Native project is a mobile-first messaging app called **Ping**. It uses a local demo conversation and remote contact discovery so the core experience is usable without a chat backend.

## Delivery status

All 20 phases are complete. Each phase was committed and pushed to `origin/main` separately.

## Phases 1–10

1. Initialize the Expo TypeScript project and document the delivery plan.
2. Add app identity, shared theme, and reusable mobile UI primitives.
3. Add React Navigation stack and tab navigation with real screens.
4. Build the conversation inbox with remote contacts, FlatList, and loading/error/retry states.
5. Add a conversation detail screen with route parameters and working back navigation.
6. Build the message timeline and keyboard-safe composer with sending/sent/failed lifecycle.
7. Persist conversations, drafts, and last-opened conversation using AsyncStorage JSON.
8. Add image library and camera permission flows with media preview before attaching.
9. Add local notification permission, reminder delivery, and notification-to-conversation navigation.
10. Add app foreground/background awareness, failure recovery, and project usage notes.

## Phases 11–20

11. Introduce a typed data repository and separate mock API from UI.
12. Add pull-to-refresh and stale/offline data indicators.
13. Add search and conversation filtering.
14. Add profile and settings screens with persisted preferences.
15. Add accessibility labels, dynamic text support, and touch target review.
16. Add platform-specific status bar, safe area, and Android back behavior refinements.
17. Add attachment handling states and media removal/editing.
18. Add empty states, retry affordances, and duplicate-send protection.
19. Add app icon/splash polish and Expo configuration cleanup.
20. Complete rubric walkthrough, setup guide, and release-ready handoff.

Each phase lands as a separate commit. See `RUBRIC_CHECKLIST.md` for the feature evidence and the demo's limitations.
