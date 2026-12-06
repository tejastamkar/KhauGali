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
