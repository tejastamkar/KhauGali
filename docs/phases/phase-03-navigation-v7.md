# Phase 3 — React Navigation 7 and icons

**Goal:** `@react-navigation/*` on v7, icons from `@expo/vector-icons`, and fix navigation
calls whose behavior changed in v7.

**Prerequisites:** phase 2 committed.

**Files touched:** `package.json`, `package-lock.json`, `NavBar/MainContainer.js`,
`NavBar/Screen/ProfileScreen.js`, `Screens/SignUpScreen.js`.

---

## Background: what changed in v7 that affects this app

1. `navigation.navigate("X")` **no longer goes back** to an existing screen `X` in a stack.
   It pushes a new one. To go back to a screen already in the stack use `navigation.popTo("X")`.
2. Navigating from a nested navigator (tab) to a screen in the parent (stack) still bubbles
   up, so `navigate("Review")`, `navigate("Camera")`, `navigate("shot")` from tab screens keep
   working unchanged.
3. Screen options used here (`headerTitleAlign`, `headerStyle`, `headerLeft`, `tabBarBadge`,
   `tabBarBadgeStyle`, `tabBarActiveTintColor`, `headerTransparent`, `headerTintColor`,
   `headerStatusBarHeight`) all still exist.
4. The whole app should be wrapped in `GestureHandlerRootView` (needed by the stack navigator
   and by `@gorhom/bottom-sheet` in phase 7).

Official guide if anything is unclear: https://reactnavigation.org/docs/upgrading-from-6.x

## Steps

### 1. Install

```bash
npm install @react-navigation/native@^7 @react-navigation/stack@^7 @react-navigation/bottom-tabs@^7
npx expo install react-native-screens react-native-safe-area-context react-native-gesture-handler
npx expo install @expo/vector-icons expo-font   # found while executing: NOT bundled with expo 58; expo-font is its peer
```

(The second command is a no-op if phase 2 already pinned them; it makes sure they match.)

### 2. `index.js`

It already starts with `import "react-native-gesture-handler";`. Leave it unchanged.

### 3. `NavBar/MainContainer.js`

a) Replace the icon import:

```js
import Ionicons from "react-native-vector-icons/Ionicons";
```
with
```js
import Ionicons from "@expo/vector-icons/Ionicons";
```

b) Wrap the root in `GestureHandlerRootView`. Add import:

```js
import { GestureHandlerRootView } from "react-native-gesture-handler";
```

and change `MainContainer` so the returned tree is:

```jsx
function MainContainer() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        {/* ...the existing <Stack.Navigator> block, unchanged... */}
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
```

c) Fix the duplicated `options` prop on the **Shots** tab. It currently has two `options`
props; the second silently overwrites the first, so the `title` was never applied. Replace:

```jsx
      <Tab.Screen
        options={{ headerTitleAlign: "center", title: "Shots" }}
        name={Reel}
        component={ReelScreen}
        options={{
          tabBarActiveTintColor: "#933FB6",
          tabBarInactiveTintColor: "gray",
        }}
      />
```
with
```jsx
      <Tab.Screen
        name={Reel}
        component={ReelScreen}
        options={{
          headerTitleAlign: "center",
          title: "Shots",
          tabBarActiveTintColor: "#933FB6",
          tabBarInactiveTintColor: "gray",
        }}
      />
```

d) Remove the unused imports `View, Text, Button` from `"react-native"` if nothing else in
the file uses them (`grep -n "<View\|<Text\|<Button" NavBar/MainContainer.js` → if empty,
delete the whole `import { View, Text, Button } from "react-native";` line).

### 4. `NavBar/Screen/ProfileScreen.js` — fix logout

Current code calls `navigate` immediately (not inside a callback) and relies on old
`navigate` semantics:

```js
  const Logout = () => {
    signOut(auth).then(
      navigation.navigate("login")
    ).catch((e) => {
      alert(e.message)
    })
  }
```

Replace with:

```js
  const Logout = () => {
    signOut(auth)
      .then(() => navigation.getParent()?.replace("login"))
      .catch((e) => alert(e.message));
  };
```

Why: `ProfileScreen` lives inside the tab navigator; its parent is the root stack. `replace`
swaps the `home` route for `login`, so Back does not return to the logged-in tabs.

Also fix the misspelled unused prop: `function ProfileScreen({ navgiation })` →
`function ProfileScreen()`.

### 5. `Screens/SignUpScreen.js` — "back to login" button

Find:

```js
onPress={() => navigation.navigate("login")}
```

Replace with:

```js
onPress={() => navigation.popTo("login")}
```

(`login` is already in the stack under `Signup`; v7 `navigate` would push a second copy.)

### 6. Leave these unchanged (they still work in v7)

- `Components/Cards.js`, `Components/Carousel.js`: `navigate("Review", { item })`
- `Components/header.js`: `navigate("Camera")`
- `NavBar/Screen/ReelScreen.js`: `navigate("shot", { data })`
- `Screens/LoginScreen.js`: `navigate("Signup")`, `replace("home")`

## Verify

```bash
grep -rn "react-native-vector-icons" App.js index.js Components NavBar Screens   # no output
grep -c "options={{ headerTitleAlign: \"center\", title: \"Shots\" }}" NavBar/MainContainer.js   # 0
grep -n "GestureHandlerRootView" NavBar/MainContainer.js   # 3 lines (import, open, close)
node -e 'const d=require("./package.json").dependencies;console.log(d["@react-navigation/native"],d["@react-navigation/stack"],d["@react-navigation/bottom-tabs"])'   # all ^7.x
```

The app still does not bundle (phases 5–7 pending). Full manual test happens in phase 8.

## Commit

```bash
git add -A
git commit -m "feat: migrate to React Navigation 7 and @expo/vector-icons"
```
