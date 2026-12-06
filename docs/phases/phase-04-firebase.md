# Phase 4 — Firebase 13, persistent login, stop storing passwords

**Goal:** Firebase JS SDK on the latest major, login that survives app restarts, and no more
plaintext passwords written to Firestore.

**Prerequisites:** phase 3 committed.

**Files touched:** `package.json`, `package-lock.json`, `firebase.js`, `Screens/SignUpScreen.js`.

---

## Background

- The app uses only the **modular** API (`initializeApp`, `getFirestore`, `getAuth`,
  `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `signOut`,
  `onAuthStateChanged`, `collection`, `getDocs`, `addDoc`). These are unchanged from v9 to v13.
- On React Native, `getAuth()` keeps the session **in memory only** → user is logged out on
  every app restart. The fix is `initializeAuth` with `getReactNativePersistence(AsyncStorage)`.
  Metro (SDK 53+) resolves the `react-native` build of `firebase/auth`, which exports
  `getReactNativePersistence`.
- **Security bug:** `SignUpScreen` writes `{ email, password }` to the `Users` collection.
  Firebase Auth already stores the password (hashed). The Firestore copy is plaintext and
  readable by anyone the Firestore rules allow. It must go.

## Steps

### 1. Read the release notes before installing

Open https://firebase.google.com/support/release-notes/js and read the "Breaking changes"
sections for **v10, v11, v12, v13**. Look only for changes to: `firebase/app`,
`firebase/auth`, `firebase/firestore`. Write anything relevant under "Notes for later" at the
bottom of this file. If something breaks one of the functions listed in Background, stop and
report.

### 2. Install

```bash
npm install firebase@^13
npx expo install @react-native-async-storage/async-storage
```

### 3. Replace `firebase.js`

Replace the whole file with:

```js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Firebase web config. These values are public identifiers, not secrets;
// access is controlled by Firestore security rules and Auth settings.
const firebaseConfig = {
  // COPY THE 7 FIELDS (apiKey ... measurementId) EXACTLY FROM THE CURRENT firebase.js
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Fast Refresh re-runs this module; auth is already initialized then.
    return getAuth(app);
  }
}

export const db = getFirestore(app);
export const auth = createAuth();
```

The `firebaseConfig` object must contain the same 7 fields with the same values as the current
file (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`,
`measurementId`). Copy them from `git show HEAD:firebase.js`. The large commented-out block at
the bottom of the old file is dead code and is dropped.

### 4. `Screens/SignUpScreen.js` — stop saving the password

Current `handleSignUp`:

```js
    const handleSignUp = () => {
        createUserWithEmailAndPassword(auth, email, password)
            .then(userCredentials => {
                const user = userCredentials.user;
                console.log('Registered with:', user.email);
            })
            .catch(error => alert(error.message))
        addDoc(collection(db, "Users"), {
            email: email,
            password: password,
        })
    }
```

Replace with:

```js
    const handleSignUp = () => {
        createUserWithEmailAndPassword(auth, email, password)
            .then(({ user }) =>
                setDoc(doc(db, "Users", user.uid), { email: user.email })
            )
            .catch(error => alert(error.message))
    }
```

And change the Firestore import line from:

```js
import { addDoc, collection } from 'firebase/firestore';
```
to:
```js
import { doc, setDoc } from 'firebase/firestore';
```

What changed:
- password is **never** written to Firestore;
- the profile doc is written only **after** the account was created (before, a failed signup
  still created a doc);
- doc id = Auth `uid`, so one doc per user and Firestore rules can use
  `request.auth.uid == userId`.

Check nothing else reads `password` from the `Users` collection:

```bash
grep -rn "\"Users\"\|'Users'" App.js Components Data NavBar Screens
```

Only `SignUpScreen.js` should match. If another file reads `Users` docs, report it.

### 5. Quick check: no other auth initialization

```bash
grep -rn "getAuth\|initializeAuth\|initializeApp" App.js Components NavBar Screens
```

No output. All files must import `auth` / `db` from `firebase.js`.

### 6. Owner decision — existing plaintext passwords (do NOT do this yourself)

Documents already in the `Users` collection still contain `password` fields. An agent must not
delete production data. Add this to the PR description / report for the owner:

> The `Users` Firestore collection contains plaintext passwords from earlier sign-ups.
> Recommended: in the Firebase console, delete the `password` field from every `Users` doc
> (or delete the collection if it is only test data), then ask affected users to change their
> passwords if they reuse them elsewhere. Also review Firestore security rules so `Users/{uid}`
> is readable/writable only by `request.auth.uid == uid`.

## Verify

```bash
grep -rn "password:" Screens/SignUpScreen.js     # no output
grep -c "getReactNativePersistence" firebase.js  # 2 (import + use)
grep -c "apiKey" firebase.js                     # 1, with the original value
node -e 'console.log(require("./package.json").dependencies.firebase)'   # ^13.x
```

Runtime check comes in phase 8 (login, kill app, reopen → still logged in).

## If it fails (at runtime in phase 8)

- `getReactNativePersistence is not a function` → Metro is resolving the browser build.
  Check `npx expo-doctor`, and that `metro.config.js` is still the default
  `getDefaultConfig(__dirname)`. If still failing, pin `firebase@^12` and retry; if that also
  fails, report.

## Commit

```bash
git add -A
git commit -m "fix(security): stop storing plaintext passwords; upgrade Firebase to v13 with persistent auth"
```

## Notes for later

(Add findings from release notes here.)
