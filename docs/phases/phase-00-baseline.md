# Phase 0 — Baseline and safety net

**Goal:** a dedicated branch, a written record of the "before" state, and confirmed tooling.
No code changes.

**Prerequisites:** none.

**Files touched:** `docs/phases/baseline.txt` (new).

---

## Steps

### 1. Clean tree, new branch

```bash
git status            # must say "nothing to commit, working tree clean"
git checkout -b upgrade/expo-sdk-58
```

If the tree is not clean: stop and ask the owner what to do with the changes.

### 2. Check tools

```bash
node -v      # must be 22.13+ or 24.3+ (24.x LTS recommended)
npm -v       # 10+ is fine
java -version   # needed for Android build in phase 8: JDK 17
xcodebuild -version   # macOS only, for iOS build in phase 8: latest stable Xcode
```

Record the output. A wrong Node version is the only blocker here; Java/Xcode are only needed
in phase 8.

### 3. Record the baseline

```bash
{
  echo "== date"; date
  echo "== node"; node -v
  echo "== audit"; npm audit --package-lock-only 2>&1 | tail -5
  echo "== top-level deps"; node -e 'const p=require("./package.json");console.log(JSON.stringify({...p.dependencies,...p.devDependencies},null,2))'
} > docs/phases/baseline.txt
```

Expected audit tail (2026-12-06): `119 vulnerabilities (4 low, 31 moderate, 64 high, 20 critical)`.

### 4. Write down how the app currently behaves (manual, 5 minutes)

Only if the old app still runs on a device/emulator. If it does not run, skip and note
"old app does not run" in `baseline.txt`. Otherwise list, in `baseline.txt`:
- Login with an existing account → lands on Home tab with carousel + hotel cards.
- Tap a hotel card → Review screen opens; "Review" button opens bottom sheet.
- Shots tab → grid of looping muted videos; tap one → full screen video with sound.
- Camera button (Home header, left) → camera preview, Flip works.
- Profile tab → shows email; Logout returns to login.

This list is the manual test script for phase 8.

## Verify

- `git branch --show-current` prints `upgrade/expo-sdk-58`.
- `docs/phases/baseline.txt` exists and has the audit line.

## Commit

```bash
git add docs/phases/baseline.txt
git commit -m "chore: record dependency baseline before Expo SDK 58 upgrade"
```
