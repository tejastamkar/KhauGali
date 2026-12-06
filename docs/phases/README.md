# KhauGali — Dependency Upgrade Plan

Goal: move the app from a 2022 stack (Expo SDK 44, React Native 0.64, React 17) to the
current stack (Expo SDK 58, React Native 0.88, React 19) and clear the `npm audit` findings.

Written so that one agent (or developer) can pick up **one phase at a time**, finish it,
commit it, and stop. Every phase file is self-contained: goal, files touched, exact
commands, exact code, how to verify, commit message.

---

## Rules for whoever executes a phase

1. **Do phases in order.** Never start phase N+1 before phase N is committed.
2. **Read the whole phase file before running anything.**
3. **Only touch the files the phase lists.** If you think another file needs a change,
   write it down under "Notes for later" at the end of the phase file. Do not fix it.
4. **Install native packages with `npx expo install <pkg>`, never `npm install <pkg>`.**
   `expo install` picks the version that matches the Expo SDK. Plain `npm install`
   is only for packages that are pure JS and not in Expo's list (the phase will say so).
5. **Never use `--force`.** If `npm` reports a peer-dependency conflict, stop and report it.
   `--legacy-peer-deps` is allowed only where a phase explicitly says so.
6. **One commit per phase**, on the working branch, using the commit message in the phase.
7. If a verification step fails and the phase's "If it fails" section does not cover it,
   **stop and report** the exact error. Do not improvise large changes.
8. Tick the checkbox in the progress table below when the phase is committed.

---

## Current state (measured 2026-12-06)

| Item | Now | Target |
|---|---|---|
| Expo SDK | 44 | **58** (`expo@~58.1.1`) |
| React Native | 0.64.3 | **0.88.1** (pinned by SDK 58) |
| React | 17.0.1 | **19.3.0** (pinned by SDK 58) |
| Firebase JS SDK | 9.6.4 | **13.x** |
| React Navigation | 6.x (+ unused v4) | **7.x** |
| Reanimated | 2.3 | **4.x** (+ `react-native-worklets`) |
| Video | `expo-av` (removed from SDK) | **`expo-video`** |
| Camera | `Camera` + `expo-permissions` | **`CameraView`** + permission hooks |
| Bottom sheet | `reanimated-bottom-sheet` (dead) | **`@gorhom/bottom-sheet` v5** |
| Icons | `react-native-vector-icons` | **`@expo/vector-icons`** (already shipped by Expo) |
| Native folders | hand-made `android/` + `ios/` (RN 0.64, Flipper, unimodules) | **generated** by `npx expo prebuild` (Continuous Native Generation) |
| `npm audit` | 119 vulns (20 critical, 64 high, 31 moderate, 4 low) | 0 critical / 0 high in runtime deps |
| Node | 24.11.1 | SDK 58 needs `^22.13 \|\| ^24.3 \|\| >=26` — OK |

### Why jump straight to SDK 58 instead of 44 → 45 → … → 58

Expo normally recommends one SDK at a time. We skip that here because:
- the app is small (~1,700 lines of JS, 16 files);
- the `android/` and `ios/` folders are thrown away and regenerated (phase 2), so there is
  no hand-written native code to migrate step by step;
- every package that changed API is rewritten anyway (video, camera, bottom sheet).

### Packages that are installed but never imported (will be removed in phase 1)

`react-navigation` (v4), `react-native-video`, `react-native-unimodules`,
`react-native-tab-view` (only an unused `TabBar` import), `react-native-pager-view`,
`expo-updates` (no OTA updates are used).

---

## Phases

| # | File | What | Size | Done |
|---|---|---|---|---|
| 0 | [phase-00-baseline.md](phase-00-baseline.md) | Branch, record baseline, check tools | S | [ ] |
| 1 | [phase-01-remove-unused.md](phase-01-remove-unused.md) | Delete dead deps and dead imports | S | [ ] |
| 2 | [phase-02-expo-sdk-58-core.md](phase-02-expo-sdk-58-core.md) | Bump Expo/React/RN, regenerate native folders, config | L | [ ] |
| 3 | [phase-03-navigation-v7.md](phase-03-navigation-v7.md) | React Navigation 7 + icons | M | [ ] |
| 4 | [phase-04-firebase.md](phase-04-firebase.md) | Firebase 13, auth persistence, **stop storing passwords** | M | [ ] |
| 5 | [phase-05-video.md](phase-05-video.md) | `expo-av` → `expo-video` | M | [ ] |
| 6 | [phase-06-camera.md](phase-06-camera.md) | New camera + media library API | M | [ ] |
| 7 | [phase-07-bottom-sheet.md](phase-07-bottom-sheet.md) | `reanimated-bottom-sheet` → `@gorhom/bottom-sheet` | M | [ ] |
| 8 | [phase-08-verify-and-audit.md](phase-08-verify-and-audit.md) | Full build, device test, `npm audit`, cleanup | M | [ ] |

**Important — the app will not bundle between the end of phase 2 and the end of phase 7.**
Phase 2 removes `expo-av`, `expo-permissions` and `reanimated-bottom-sheet` because they
do not exist for SDK 58. Phases 5, 6 and 7 replace them. Each of those phases has its own
grep-based check. The first full bundle check is at the end of phase 7.
If you need the app running sooner, do phases 5–7 right after phase 2 (they do not depend
on 3 or 4).

---

## Security issues found while planning (fixed inside the phases)

1. **Plaintext passwords are written to Firestore.** `Screens/SignUpScreen.js` saves
   `{ email, password }` into the `Users` collection. Fixed in phase 4. Existing documents
   still hold passwords — the project owner must decide how to clean them (phase 4, step 6).
2. **119 known vulnerabilities** in the dependency tree, almost all from the old Expo / RN /
   Metro / Babel toolchain. Fixed by phases 1–2, confirmed in phase 8.
3. `firebase.js` and `google-services.json` contain the Firebase config. These Firebase
   *web* API keys are identifiers, not secrets — safety comes from **Firestore security
   rules and Auth settings**, which are not in this repo. Phase 8 has a checklist item to
   review them in the Firebase console. Not moved to env vars (no gain for a public key).

## Out of scope (do not do during this upgrade)

- TypeScript migration, ESLint/Prettier setup, refactoring class components to hooks.
- Fixing UI bugs not caused by the upgrade (e.g. `HomeScreen` mutating `this.state`).
- Expo Router migration.
- EAS Build / store submission setup.
