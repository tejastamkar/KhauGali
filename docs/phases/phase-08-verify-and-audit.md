# Phase 8 — Build, device test, audit, wrap-up

**Goal:** prove the upgraded app builds and runs on Android and iOS, the vulnerability count
is down, and the owner has a clear list of follow-ups.

**Prerequisites:** phase 7 committed (bundle check passed).

**Files touched:** `docs/phases/baseline.txt` (append "after" section), `docs/phases/README.md`
(tick boxes). Code changes only for regressions found here — one fix per commit.

---

## Steps

### 1. Health checks

```bash
npx expo-doctor
npx expo install --check
```

Both must pass with no errors. Fix version mismatches with `npx expo install --fix`.

### 2. Audit

```bash
npm audit --omit=dev
npm audit
```

Targets:
- `npm audit --omit=dev`: **0 critical, 0 high.**
- full `npm audit`: remaining findings are allowed only in build-time tooling that does not
  ship in the app. List each remaining high/critical with the package path in
  `baseline.txt`.

Allowed fix: `npm audit fix` (**without** `--force`). After it, re-run `npx expo install --check`;
if it reports mismatches, revert with `git checkout package.json package-lock.json` and keep
the findings listed instead. `--force` is never allowed — it installs versions that break the
Expo SDK pins.

### 3. Native build

Android (needs Android Studio + emulator or a USB device, JDK 17):
```bash
npx expo prebuild --clean
npx expo run:android
```

iOS (macOS + Xcode):
```bash
npx expo run:ios
```

If the Android build fails on `google-services`: confirm the `package_name` inside
`google-services.json` is `com.tejasdev26.khaugalli`.

### 4. Manual test script

Run on Android and iOS. Mark each pass/fail in `baseline.txt`.

1. Fresh install → Login screen.
2. Register new account (test email) → lands on Home. In the Firebase console, `Users/<uid>`
   exists with **only** `email` (no `password`).
3. Kill the app, reopen → still logged in, goes straight to Home (persistence from phase 4).
4. Home: carousel + hotel cards load from Firestore.
5. Tap a hotel card → Review screen. Tap "Review" → sheet opens at ~350px. Drag up → 800px.
   Drag down / tap backdrop → closes. Type in the review box → keyboard does not cover it
   (if it does, do phase 7 step 3). Pick stars, submit → alert shows rating + text.
6. Shots tab → grid of muted looping videos. Tap one → full-screen video with sound, looping.
   Go back → no audio keeps playing.
7. Home header camera icon → permission prompt (first time) → preview. Flip switches camera.
   Click shows thumbnail.
8. Notifly tab shows badge "1".
9. Profile → shows the logged-in email. Logout → Login screen; Android back button does
   **not** return to the tabs.
10. Login page "Register" → Signup; Signup "back to login" button → returns to the same Login
    (not a second copy — press back once more and the app should exit/background).

Any failure: fix in the file of the phase that owns that feature, commit as
`fix: <what> after SDK 58 upgrade`, re-test that item.

### 5. Record the "after" state

```bash
{
  echo; echo "===== AFTER UPGRADE"; date
  echo "== audit (prod)"; npm audit --omit=dev 2>&1 | tail -3
  echo "== audit (all)"; npm audit 2>&1 | tail -3
  echo "== key versions"; node -e 'const d=require("./package.json").dependencies;for(const k of ["expo","react","react-native","firebase","@react-navigation/native","react-native-reanimated","expo-video","expo-camera","@gorhom/bottom-sheet"])console.log(k,d[k])'
} >> docs/phases/baseline.txt
```

### 6. Tick the progress table

In `docs/phases/README.md`, set every phase to `[x]`.

### 7. Hand-off notes for the owner (put in PR description)

- Owner action: clean plaintext passwords from Firestore `Users` docs (see phase 4 step 6).
- Owner action: review Firestore security rules and Firebase Auth settings in the console.
- `android/` and `ios/` are no longer committed. Anyone building must run
  `npx expo prebuild` (or `npx expo run:android|ios`, which runs it automatically).
- Use a development build (`npm start` = `expo start --dev-client`) instead of Expo Go.
- Optional later: EAS Build for store builds; a `jest-expo` + `@testing-library/react-native`
  setup if tests are wanted (the old test was removed in phase 1).

## Commit

```bash
git add -A
git commit -m "chore: verify Expo SDK 58 upgrade, record post-upgrade audit"
```

Then push the branch and open a PR to the main branch. Do not merge without the owner.
