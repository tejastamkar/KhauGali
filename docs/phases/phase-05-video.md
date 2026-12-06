# Phase 5 — `expo-av` → `expo-video`

**Goal:** replace the `Video` component from `expo-av` (removed from the SDK) with
`expo-video` in the two screens that play videos.

**Prerequisites:** phase 4 committed. `expo-video` was installed in phase 2.

**Files touched:** `NavBar/Screen/ReelScreen.js`, `Screens/ShotWin.js`.

---

## Background — API mapping

| expo-av `<Video>` prop | expo-video |
|---|---|
| `source={x}` | `useVideoPlayer(x, setup)` — `x` can be a `require(...)` asset |
| `shouldPlay` | `player.play()` in `setup` |
| `isLooping` | `player.loop = true` |
| `isMuted` | `player.muted = true/false` |
| `volume={1.0}` | `player.volume = 1` (default, can be omitted) |
| `rate={1.0}` | `player.playbackRate = 1` (default, can be omitted) |
| `resizeMode="cover"` | `<VideoView contentFit="cover" />` |
| (no controls) | `<VideoView nativeControls={false} />` |

`useVideoPlayer` is a hook, so it must be called at the top level of a function component.
Both places already render `Video` inside function components — fine.

Sources in `Data/reels.js` are `require("../Video/videoN.mp4")` — pass them through unchanged.

Docs: https://docs.expo.dev/versions/latest/sdk/video/

## Steps

### 1. `NavBar/Screen/ReelScreen.js`

a) Replace import:

```js
import { Video } from "expo-av";
```
with
```js
import { useVideoPlayer, VideoView } from "expo-video";
```

b) Inside the `Reels` component, add right after `const navigation = useNavigation();`:

```js
  const player = useVideoPlayer(data.url, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
```

c) Replace the `<Video ... />` element:

```jsx
        <Video
          source={data.url}
          rate={1.0}
          volume={1.0}
          isMuted={true}
          resizeMode="cover"
          shouldPlay
          isLooping
          style={styles.cardImage}
        />
```
with
```jsx
        <VideoView
          player={player}
          contentFit="cover"
          nativeControls={false}
          style={styles.cardImage}
        />
```

d) In `styles.cardImage`, delete the line `resizeMode: "cover",` (not a valid style for a
view; `contentFit` handles it).

### 2. `Screens/ShotWin.js`

a) Replace import:

```js
import { Video } from "expo-av";
```
with
```js
import { useVideoPlayer, VideoView } from "expo-video";
```

b) Inside `ShotsScreen`, after `const { data } = route.params;` add:

```js
  const player = useVideoPlayer(data.url, (p) => {
    p.loop = true;
    p.muted = false;
    p.play();
  });
```

c) Replace the `<Video ... />` element with:

```jsx
      <VideoView
        player={player}
        contentFit="cover"
        nativeControls={false}
        style={styles.Video}
      />
```

d) `styles.Video` has `height: "100%"` but its parent `<View>` has no size, so the video can
collapse to 0 height. Change the outer `<View>` (first element returned by `ShotsScreen`) to
`<View style={{ flex: 1 }}>`. This is the only layout change in this phase.

### 3. Leave alone

Typos like `styles={{ flex: 1 }}`, `flew: 1`, `heigth` in these files are pre-existing and
cosmetic. Do not fix them here; list them under "Notes for later".

## Verify

```bash
grep -rn "expo-av" App.js index.js Components NavBar Screens   # no output
grep -rnw "<Video" Components NavBar Screens                   # no output
grep -rn "useVideoPlayer" NavBar Screens | wc -l               # 4 (2 imports + 2 calls)
```

## Commit

```bash
git add -A
git commit -m "feat: migrate video playback from expo-av to expo-video"
```

## Notes for later

(Cosmetic typos found, performance notes, etc.)
