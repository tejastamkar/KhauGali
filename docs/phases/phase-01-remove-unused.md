# Phase 1 — Remove unused dependencies and dead imports

**Goal:** shrink the dependency tree before upgrading. Fewer packages = fewer conflicts and
fewer audit findings. Pure deletion, no behavior change.

**Prerequisites:** phase 0 committed.

**Files touched:** `package.json`, `package-lock.json`, `NavBar/MainContainer.js`,
`__tests__/App.js` (deleted).

---

## Steps

### 1. Confirm each package is unused

Run this. Every line must print `0` (zero matches in app code):

```bash
for p in "react-navigation['\"/]" "react-native-video" "react-native-unimodules" \
         "react-native-pager-view" "expo-updates"; do
  printf "%s: " "$p"
  grep -rlE "from ['\"]$p|require\(['\"]$p" App.js index.js firebase.js Components Data NavBar Screens | wc -l
done
```

Note: the pattern `react-navigation['"/]` matches the old v4 package only, not `@react-navigation/*`.

`react-native-tab-view` will print 1 (`NavBar/MainContainer.js`) — handled in step 2.

If any other package prints a non-zero number: do **not** remove that package; note it and continue.

### 2. Remove the dead `TabBar` import

In `NavBar/MainContainer.js` delete this line (it is imported but never used):

```js
import { TabBar } from "react-native-tab-view";
```

Check: `grep -n "TabBar" NavBar/MainContainer.js` prints nothing.

### 3. Uninstall

```bash
npm uninstall react-navigation react-native-video react-native-unimodules \
  react-native-tab-view react-native-pager-view expo-updates
```

If npm fails with `ERESOLVE` (peer conflicts from the old tree), run the same command with
`--legacy-peer-deps`. This is the only phase where that flag is allowed without asking,
because the tree is about to be replaced in phase 2.

### 4. Delete the stale test

`__tests__/App.js` uses `react-test-renderer`, which is not installed and is deprecated in
React 19. There is no `jest` setup and no `test` script, so the file never runs.

```bash
git rm __tests__/App.js
```

(Adding a real test setup is out of scope; phase 8 notes how to add one later.)

## Verify

```bash
node -e 'const d=require("./package.json").dependencies;for(const k of ["react-navigation","react-native-video","react-native-unimodules","react-native-tab-view","react-native-pager-view","expo-updates"]) if(d[k]) {console.error("still present:",k);process.exit(1)} console.log("ok")'
```

Prints `ok`.

Do **not** try to run the app here; the native folders still reference `expo-updates` and
unimodules and will be regenerated in phase 2.

## Commit

```bash
git add -A
git commit -m "chore: remove unused dependencies and stale test"
```
