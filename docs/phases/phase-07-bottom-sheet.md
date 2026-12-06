# Phase 7 — `reanimated-bottom-sheet` → `@gorhom/bottom-sheet`

**Goal:** the "Review" bottom sheet on the Review screen works on Reanimated 4.
After this phase the app bundles again.

**Prerequisites:** phase 6 committed. `@gorhom/bottom-sheet@^5` installed in phase 2.
`GestureHandlerRootView` wraps the app since phase 3.

**Files touched:** `Screens/Review/ReviewScreen.js`, and — only if step 3 says so —
`Screens/Review/AddReviewScreen.js`.

---

## Background

Current `ReviewScreen.js`:
- uses `BottomSheet` from `reanimated-bottom-sheet` with `snapPoints={[0, 350, 800]}`,
  `initialSnap={0}`, `renderContent={Popcont}`, `renderHeader={headerPil}`,
  `callbackNode={fall}`;
- dims the page using `Animated.Value` (Reanimated 1 API — gone in Reanimated 2+);
- assigns `bs = React.createRef()` and `fall = new Animated.Value(1)` **without** `const`
  (implicit globals, recreated on every render);
- opens the sheet with `bs.current.snapTo(1)`.

Mapping to `@gorhom/bottom-sheet` v5:

| old | new |
|---|---|
| `snapPoints={[0, 350, 800]}` + `initialSnap={0}` (0 = closed) | `snapPoints={[350, 800]}` + `index={-1}` (-1 = closed) |
| `bs.current.snapTo(1)` | `sheetRef.current?.snapToIndex(0)` (350 is now index 0) |
| `renderHeader={headerPil}` | `handleComponent={headerPil}` |
| `renderContent={Popcont}` | children: `<BottomSheetView><Popcont /></BottomSheetView>` |
| `callbackNode={fall}` + `Animated.View` opacity | `backdropComponent` using `BottomSheetBackdrop` |
| `enabledGestureInteraction` | `enablePanDownToClose` |

Docs: https://gorhom.dev/react-native-bottom-sheet/

## Steps

### 1. Look at what `Popcont` and `headerPil` are

```bash
grep -n "export" Screens/Review/AddReviewScreen.js
```

Expected: `Popcont` and `headerPil` are exported **functions that return JSX** (render
functions). They can be used directly as components (`<Popcont />`) and as
`handleComponent={headerPil}`. If either one is **not** a function (e.g. a JSX element
constant), stop and report.

### 2. Rewrite the component in `Screens/Review/ReviewScreen.js`

Replace the imports:

```js
import Animated from "react-native-reanimated";
import BottomSheet from "reanimated-bottom-sheet";
```
with
```js
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
```

Replace the whole `export function ReviewScreen({ route }) { ... }` function (keep the
`styles` object below it untouched) with:

```jsx
export function ReviewScreen({ route }) {
  const { item } = route.params;
  const sheetRef = React.useRef(null);
  const snapPoints = React.useMemo(() => [350, 800], []);
  const renderBackdrop = React.useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.9}
      />
    ),
    []
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        style={{ backgroundColor: "#fff", height: "100%" }}
        ListHeaderComponent={
          <View style={styles.cardView}>
            <Image style={styles.image} source={{ uri: item.url }} />
          </View>
        }
        ListFooterComponent={
          <>
            <HotelReview item={item} />
            <View
              style={{
                width: "100%",
                height: 1,
                backgroundColor: "black",
                marginBottom: 20,
                marginTop: 20,
              }}
            />
            <View style={styles.RowView}>
              <Text style={styles.header}>UserReview</Text>
              <TouchableOpacity
                onPress={() => sheetRef.current?.snapToIndex(0)}
                style={styles.ReviewBtn}
              >
                <Text style={{ color: "#fff", alignSelf: "center", top: 7 }}>
                  Review
                </Text>
              </TouchableOpacity>
            </View>
            <UserReview data={Users} />
          </>
        }
      />
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        handleComponent={headerPil}
        backdropComponent={renderBackdrop}
      >
        <BottomSheetView>
          <Popcont />
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}
```

Notes:
- `BottomSheet` is now **after** the list so it renders on top (gorhom renders in place, not
  in a portal).
- The black background + opacity trick is replaced by the backdrop. Tapping the backdrop
  closes the sheet.
- All other imports in the file (`View, Image, StyleSheet, Dimensions, FlatList, Text,
  TouchableOpacity`, `HotelReview`, `Users`, `UserReview`, `Popcont, headerPil`) stay.

### 3. Text input inside the sheet

`Popcont` contains a `TextInput` for the review text. Inside a bottom sheet the keyboard can
cover it. Test this in phase 8. **Only if** the keyboard covers the input, change that one
`TextInput` in `Screens/Review/AddReviewScreen.js` to `BottomSheetTextInput`:

```js
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
```
and rename the tag `<TextInput` → `<BottomSheetTextInput` (props unchanged). Otherwise leave
`AddReviewScreen.js` untouched.

### 4. First full bundle check of the upgrade

All removed packages are now replaced. This must succeed:

```bash
npx expo export --platform android --output-dir /tmp/khaugali-export-android
npx expo export --platform ios --output-dir /tmp/khaugali-export-ios
rm -rf /tmp/khaugali-export-android /tmp/khaugali-export-ios
```

If it fails with `Unable to resolve module X`:
- `X` is one of `expo-av`, `expo-permissions`, `reanimated-bottom-sheet`,
  `react-native-vector-icons`, `react-native-tab-view` → an import was missed in phases 3–7;
  `grep -rn "X" App.js Components NavBar Screens` and fix that import using the matching phase.
- anything else → report.

## Verify

```bash
grep -rn "reanimated-bottom-sheet\|Animated.Value\|snapTo(" App.js Components NavBar Screens   # no output
```

And step 4 passed.

## Commit

```bash
git add -A
git commit -m "feat: replace reanimated-bottom-sheet with @gorhom/bottom-sheet v5"
```
