# Phase 6 — Camera: `Camera` + `expo-permissions` → `CameraView` + hooks

**Goal:** the Camera screen works with the SDK 58 `expo-camera` and `expo-media-library` APIs.

**Prerequisites:** phase 5 committed. `expo-camera` and `expo-media-library` were bumped in
phase 2; permission strings were added to `app.json` in phase 2.

**Files touched:** `NavBar/Screen/Camerapage.js` only.

---

## Background — what is broken today, besides the upgrade

- `Camera` component and `Camera.Constants.Type` no longer exist → `CameraView` with
  `facing="front" | "back"`.
- `expo-permissions` no longer exists → `useCameraPermissions()` from `expo-camera`,
  `MediaLibrary.requestPermissionsAsync()` from `expo-media-library`.
- `takePictureAsync()` returns `{ uri }`, the code reads `data.url` (always `undefined`).
- `Image` is used but never imported → would crash when a photo is shown.
- `handlesave` calls `createAlbumAsync(photo)` with a URI — wrong; it must create an asset
  first. `handlesave` is never called today (its call is commented out). Keep it uncalled but
  correct, so nothing new happens on the user's device without the owner deciding.

Docs: https://docs.expo.dev/versions/latest/sdk/camera/ and
https://docs.expo.dev/versions/latest/sdk/media-library/ — if a function name below does
not exist in the SDK 58 docs, use the documented equivalent and note it.

**SDK 58 note (found while executing):** the default `expo-media-library` import now exposes a
new class-based API and its old function names throw at runtime. The old functions used below
live in `expo-media-library/legacy`, so that is the import used.

## Steps

### 1. Replace the whole file `NavBar/Screen/Camerapage.js` with

```jsx
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library/legacy";

const { width, height } = Dimensions.get("window");

export function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState("front");
  const [image, setImage] = useState(null);
  const cameraRef = useRef(null);

  const takePic = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync();
    setImage(photo.uri);
    // handleSave(photo.uri); // saving was disabled before the upgrade too; enable when wanted
  };

  // Saves a photo into a "khaugalli" album. Not called yet (same as before the upgrade).
  const handleSave = async (uri) => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== "granted") return;
    const asset = await MediaLibrary.createAssetAsync(uri);
    const album = await MediaLibrary.getAlbumAsync("khaugalli");
    if (album) {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    } else {
      await MediaLibrary.createAlbumAsync("khaugalli", asset, false);
    }
  };

  if (!permission) {
    return <View />;
  }
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>We need camera access to take photos.</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={styles.msg}>Grant permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
      <View style={styles.overlay} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.button}
          onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
        >
          <Text style={styles.text}> Flip </Text>
        </TouchableOpacity>
        {image && <Image source={{ uri: image }} style={styles.preview} />}
        <TouchableOpacity style={styles.button1} onPress={takePic}>
          <Text style={styles.text}> Click </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width, height, backgroundColor: "#000" },
  camera: { width: width - 10, height: height - 120, alignSelf: "center" },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 40,
  },
  button: { width: 100, height: 100, alignSelf: "center" },
  button1: { width: 100, height: 100, alignSelf: "center", marginBottom: 80 },
  preview: { width: 120, height: 160 },
  text: { fontSize: 35 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  msg: { fontSize: 18, marginBottom: 12 },
});
```

Notes on intentional choices:
- Buttons are drawn **over** the camera (sibling overlay) instead of as children of
  `CameraView`; overlay is the pattern Expo documents for `CameraView`.
- `ratio="4:3"` was removed; the view size controls framing.
- Unused `useEffect` import and `camera` state are gone (replaced by `cameraRef`).
- Export name `CameraScreen` is unchanged; `MainContainer.js` imports it as is.

### 2. Confirm nothing else uses the old APIs

```bash
grep -rn "expo-permissions\|Camera.Constants\|from \"expo-camera\"" App.js Components NavBar Screens
```

Only `NavBar/Screen/Camerapage.js` with `CameraView, useCameraPermissions` should appear.

## Verify

```bash
grep -rn "expo-permissions" App.js Components NavBar Screens package.json   # no output
grep -c "CameraView" NavBar/Screen/Camerapage.js                            # 2 or more
```

Device test (phase 8): open camera, deny permission → message + "Grant permission" button;
grant → preview, Flip switches lens, Click shows a small thumbnail.

## Commit

```bash
git add -A
git commit -m "feat: migrate camera screen to expo-camera CameraView and permission hooks"
```
