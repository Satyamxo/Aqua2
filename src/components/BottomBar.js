import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

export default function BottomBar({ navigation }) {
  return (
    <View style={styles.container}>

      <TouchableOpacity onPress={() => navigation.navigate("Home")}>
        <Icon name="home-outline" size={28} color="#0077B6" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Search")}>
        <Icon name="search-outline" size={28} color="#0077B6" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Analysis")}>
        <Icon name="analytics-outline" size={30} color="#0077B6" />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Prediction")}>
        <Icon name="trending-up-outline" size={28} color="#0077B6" />
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 65,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 0.5,
    borderColor: "#ccc",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 6,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
});
