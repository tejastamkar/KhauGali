import * as React from "react";
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  FlatList,
  Text,
  TouchableOpacity,
} from "react-native";
import HotelReview from "./HotelReview";
import { Users } from "../../Data/UserData";
import { UserReview } from "./UserReview";
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import { Popcont, headerPil } from "./AddReviewScreen";

const { width, height } = Dimensions.get("window");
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

const styles = StyleSheet.create({
  cardView: {
    width: width - 20,
    height: height / 4,
    backgroundColor: "white",
    margin: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0.5, height: 0.5 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 5,
  },
  textView: {
    marginLeft: 20,
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 10,
  },
  image: {
    width: width - 20,
    height: height / 4,
    borderRadius: 10,
  },
  header: {
    fontSize: 26,
    color: "#933FB6",
    marginLeft: 20,
  },
  RowView: {
    flex: 1,
    flexDirection: "row",
  },
  ReviewBtn: {
    width: 70,
    height: 30,
    borderRadius: 5,
    backgroundColor: "#933FB6",
    marginLeft: width - 230,
  },
});
