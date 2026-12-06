import * as React from "react";
import {
  View,
  Text,
  Button,
  Dimensions,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useVideoPlayer, VideoView } from "expo-video";
import { reels } from "../../Data/reels";

const { width, heigth } = Dimensions.get("window");
const numcol = 2;
const Reels = ({ data }) => {
  const navigation = useNavigation();
  const player = useVideoPlayer(data.url, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <View styles={{ flex: 1 }}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate("shot", { data })}
      >
        <VideoView
          player={player}
          contentFit="cover"
          nativeControls={false}
          style={styles.cardImage}
        />
        <View style={styles.textView}>
          <View style={{ flew: 1, flexDirection: "row" }}>
            <Image source={require("../../Images/Icons/videoicon.png")} />
            <Text style={styles.itemTitle}>{data.name}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const ReelCard = ({ data }) => {
  if (data && data.length) {
    return (
      <FlatList
        data={data}
        renderItem={({ item }) => {
          return <Reels data={item} />;
        }}
        keyExtractor={(item, index) => index.toString()}
        numColumns={numcol}
      />
    );
  } else {
    console.log("no data");
    return null;
  }
};

export default function ReelScreen({ navigation }) {
  return (
    <View styles={{ flex: 1 }}>
      <ReelCard data={reels} />
    </View>
  );
}

const styles = StyleSheet.create({
  con: {
    width: "100%",
    margin: 5,
    flexDirection: "row",
    alignContent: "stretch",
  },
  card: {
    width: "50%",
    margin: 5,
    shadowColor: "#000",
    shadowOpacity: 10,
    shadowOffset: { width: 0.8, height: 0.3 },
    elevation: 5,
  },
  cardImage: {
    width: 190,
    height: 300,
    borderRadius: 17,
    shadowOpacity: 1,
    shadowOffset: { width: 0.5, height: 0.5 },
  },
  textView: {
    position: "absolute",
    bottom: 1,
    marginTop: 14,
    borderBottomLeftRadius: 17,
    borderBottomRightRadius: 17,
    padding: 10,
    width: 190,
    height: 35,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  itemTitle: {
    color: "white",
    fontSize: 18,
    marginLeft: 15,
    fontWeight: "bold",
  },
});
