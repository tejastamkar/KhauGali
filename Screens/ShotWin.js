import * as React from "react";
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  FlatList,
  Text,
} from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";

const { width, height } = Dimensions.get("window");

export function ShotsScreen({ route }) {
  const { data } = route.params;
  const player = useVideoPlayer(data.url, (p) => {
    p.loop = true;
    p.muted = false;
    p.play();
  });
  return (
    <View style={{ flex: 1 }}>
      <VideoView
        player={player}
        contentFit="cover"
        nativeControls={false}
        style={styles.Video}
      />
      <View style={styles.textView}>
        <View style={{ flew: 1, flexDirection: "row" }}>
          <Image source={require("../Images/Icons/videoicon.png")} />
          <Text style={styles.itemTitle}>{data.name}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  Video: {
    width: width - 5,
    height: "100%",
    alignSelf: "center",
  },
  textView: {
    position: "absolute",
    bottom: 0,
    padding: 10,
    width: width - 5,
    height: 40,
    alignSelf: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  itemTitle: {
    color: "white",
    fontSize: 18,
    // top: 10,
    marginLeft: 15,
    fontWeight: "bold",
  },
});
