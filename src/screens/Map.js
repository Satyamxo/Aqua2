import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import BottomBar from "../components/BottomBar";
import { getDWLRStations } from "../api/dwlrApi";

export default function MapScreen({ navigation }) {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Map pe markers ki fixed positions (approx India ke alag parts)
  const MARKER_SLOTS = [
    { top: "22%", left: "40%" }, // North
    { top: "35%", left: "30%" }, // North-West
    { top: "40%", left: "55%" }, // North-East
    { top: "50%", left: "38%" }, // Central
    { top: "60%", left: "28%" }, // West
    { top: "65%", left: "55%" }, // East
    { top: "72%", left: "40%" }, // South
    { top: "55%", left: "45%" },
    { top: "48%", left: "60%" },
    { top: "30%", left: "50%" },
  ];

  useEffect(() => {
    loadStations();
  }, []);

  async function loadStations() {
    try {
      const data = await getDWLRStations();
      setStations(data || []);
    } catch (err) {
      console.log("Error loading DWLR stations:", err);
      setStations([]);
    } finally {
      setLoading(false);
    }
  }

  function getMarkerColor(level) {
    if (level === undefined || level === null) return "#888";

    if (level > 15) return "#2ECC71";  // Good
    if (level > 10) return "#F1C40F";  // Moderate
    return "#E74C3C";                  // Critical
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00B4D8" />
        <Text style={{ marginTop: 10, color: "#fff" }}>
          Loading DWLR stations...
        </Text>
      </View>
    );
  }

  // Sirf utne hi stations dikhaenge jitne slots available hain
  const stationsToShow = stations.slice(0, MARKER_SLOTS.length);

  return (
    <>
      <View style={styles.root}>
        <Text style={styles.header}>DWLR Spatial View</Text>

        <View style={styles.mapWrapper}>
          <ImageBackground
            // 👉 yahi path use karo jo abhi kaam kar raha hai
            source={require("../assets/india-dark-map.png")}
            style={styles.mapImage}
            resizeMode="contain"
          >
            {/* Markers overlay */}
            {stationsToShow.map((station, index) => {
              const slot = MARKER_SLOTS[index];
              return (
                <TouchableOpacity
                  key={station.id || index}
                  style={[styles.marker, slot]}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("StationDetail", { station })
                  }
                >
                  <View
                    style={[
                      styles.markerDot,
                      { backgroundColor: getMarkerColor(station.level) },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </ImageBackground>
        </View>

        {/* Legend */}
        <View style={styles.legendRow}>
          <LegendItem color="#2ECC71" label="Good" />
          <LegendItem color="#F1C40F" label="Moderate" />
          <LegendItem color="#E74C3C" label="Critical" />
          <LegendItem color="#888" label="Unknown" />
        </View>
      </View>

      <BottomBar navigation={navigation} />
    </>
  );
}

function LegendItem({ color, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#020817",
    paddingTop: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: "700",
    color: "#E0F4FF",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  mapWrapper: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },
  marker: {
    position: "absolute",
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  markerDot: {
    width: 10,
    height: 10,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 8,
    backgroundColor: "#020817",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 6,
    marginRight: 4,
  },
  legendText: {
    fontSize: 11,
    color: "#E0F4FF",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#020817",
    justifyContent: "center",
    alignItems: "center",
  },
});
