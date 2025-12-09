import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import BottomBar from "../components/BottomBar";

const { width } = Dimensions.get("window");

export default function Home({ navigation }) {
  const [totalStations, setTotalStations] = useState(0);
  const [todayStatus, setTodayStatus] = useState("Loading...");
  const [trendData, setTrendData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLevel, setCurrentLevel] = useState("--");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const getStationsData = async () => {
    try {
      const res = await fetch("http://10.0.2.2:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      console.log("PREDICT:", data);
      return data;
    } catch (err) {
      console.error("API ERROR:", err);
      return null;
    }
  };

const loadDashboard = useCallback(async () => {
  setIsLoading(true);

  try {
    const data = await getStationsData();
    if (!data) throw new Error("No backend response");

    // TOTAL STATIONS (from water_levels array)
    setTotalStations((data.water_levels || []).length);

    // TREND = last 7 recharge values
    const recharge = data.recharge || [];
    const last7 = recharge.slice(-7);

    setTrendData(last7);

    const lastValue = last7[last7.length - 1] || 0;
    setCurrentLevel(lastValue.toFixed(2));

    // STATUS (NO DECLINE)
    if (last7.length >= 2) {
      const diff = last7[last7.length - 1] - last7[last7.length - 2];

      if (diff < -0.5) {
        setTodayStatus("Recharge Increasing");
      } else {
        setTodayStatus("Stable Levels");
      }
    }
  } catch (err) {
    console.error("Dashboard Error:", err);
    setTotalStations(0);
    setTrendData([]);
  }

  setIsLoading(false);
}, []);

useEffect(() => {
  loadDashboard();

  Animated.parallel([
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
  ]).start();
}, [loadDashboard, fadeAnim, slideAnim]);


 const getStatusColor = () => {
  if (todayStatus.includes("Increasing")) return "#10B981"; // green
  return "#F59E0B"; // stable
};

const getStatusIcon = () => {
  if (todayStatus.includes("Increasing")) return "trending-up";
  return "remove-outline";
};

const getProgressWidth = () => {
  if (todayStatus.includes("Increasing")) return "75%";
  return "50%";
};


  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <Animated.View
          style={[
            styles.headerContainer,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Welcome back</Text>
              <Text style={styles.header}>Groundwater Dashboard</Text>
            </View>
            <TouchableOpacity style={styles.notificationButton}>
              <Icon name="notifications-outline" size={24} color="#0A2A43" />
              <View style={styles.badge} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* LOADING */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0077B6" />
            <Text style={styles.loadingText}>Loading dashboard...</Text>
          </View>
        ) : (
          <>
            {/* STATS */}
            <Animated.View
              style={[
                styles.statsContainer,
                { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
              ]}
            >
              {/* Total Stations */}
              <View style={[styles.card, styles.primaryCard]}>
                <View style={styles.cardHeader}>
                  <View
                    style={[styles.iconCircle, { backgroundColor: "#E0F2FE" }]}
                  >
                    <Icon name="water" size={28} color="#0077B6" />
                  </View>
                  <View style={styles.cardBadge}>
                    <Text style={styles.badgeText}>Active</Text>
                  </View>
                </View>

                <Text style={styles.cardValue}>{totalStations}</Text>
                <Text style={styles.cardTitle}>DWLR Stations</Text>

                
              </View>

              {/* Status */}
             
            </Animated.View>

           {/* <ArtificialRechargeCard /> */}

           <TouchableOpacity
  style={styles.navCard}
  onPress={() => navigation.navigate("StateRecharge")}
  activeOpacity={0.7}
>
  <View style={[styles.navIconBox, { backgroundColor: "#E0F2FE" }]}>
    <Icon name="analytics" size={28} color="#0077B6" />
  </View>
  <Text style={styles.navTitle}>State Recharge</Text>
  <Text style={styles.navSubtitle}>ΔS by state</Text>
  <Icon
    name="arrow-forward"
    size={20}
    color="#94A3B8"
    style={styles.navArrow}
  />
</TouchableOpacity>



            {/* Quick Access */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quick Access</Text>
            </View>

            <View style={styles.quickAccessGrid}>
              <TouchableOpacity
                style={styles.navCard}
                onPress={() => navigation.navigate("Stations")}
              >
                <View style={[styles.navIconBox, { backgroundColor: "#DBEAFE" }]}>
                  <Icon name="list" size={28} color="#0077B6" />
                </View>
                <Text style={styles.navTitle}>Stations</Text>
                <Text style={styles.navSubtitle}>View all stations</Text>
                <Icon
                  name="arrow-forward"
                  size={20}
                  color="#94A3B8"
                  style={styles.navArrow}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.navCard}
                onPress={() => navigation.navigate("Trends")}
              >
                <View style={[styles.navIconBox, { backgroundColor: "#DCFCE7" }]}>
                  <Icon name="stats-chart" size={28} color="#10B981" />
                </View>
                <Text style={styles.navTitle}>Trends</Text>
                <Text style={styles.navSubtitle}>Analysis & insights</Text>
                <Icon
                  name="arrow-forward"
                  size={20}
                  color="#94A3B8"
                  style={styles.navArrow}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.navCard}
                onPress={() => navigation.navigate("Map")}
              >
                <View style={[styles.navIconBox, { backgroundColor: "#FEF3C7" }]}>
                  <Icon name="map" size={28} color="#F59E0B" />
                </View>
                <Text style={styles.navTitle}>Map</Text>
                <Text style={styles.navSubtitle}>Location view</Text>
                <Icon
                  name="arrow-forward"
                  size={20}
                  color="#94A3B8"
                  style={styles.navArrow}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.navCard}>
                <View style={[styles.navIconBox, { backgroundColor: "#FCE7F3" }]}>
                  <Icon name="document-text" size={28} color="#EC4899" />
                </View>
                <Text style={styles.navTitle}>Reports</Text>
                <Text style={styles.navSubtitle}>Generate reports</Text>
                <Icon
                  name="arrow-forward"
                  size={20}
                  color="#94A3B8"
                  style={styles.navArrow}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.bottomSpace} />
          </>
        )}
      </ScrollView>

      <BottomBar navigation={navigation} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  loadingContainer: { alignItems: "center", paddingVertical: 100 },
  loadingText: { marginTop: 16, fontSize: 16, color: "#64748B" },

  headerContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  greeting: { fontSize: 14, color: "#64748B" },
  header: { fontSize: 28, fontWeight: "700", color: "#0F172A" },

  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },

  statsContainer: { paddingHorizontal: 20, marginBottom: 24 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },

  primaryCard: { borderLeftWidth: 4, borderLeftColor: "#0077B6" },
  statusCard: { borderLeftWidth: 4, borderLeftColor: "#10B981" },

  cardHeader: { flexDirection: "row", justifyContent: "space-between" },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },

  cardBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: { fontSize: 12, color: "#10B981", fontWeight: "600" },

  cardValue: {
    fontSize: 40,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },

  statusValue: { fontSize: 20, fontWeight: "700" },

  cardTitle: { fontSize: 14, color: "#64748B", marginBottom: 12 },

  cardFooter: { flexDirection: "row", alignItems: "center" },
  changeText: { marginLeft: 4, color: "#10B981" },

  progressBar: {
    height: 6,
    backgroundColor: "#F1F5F9",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 20, fontWeight: "700" },

  chartCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  chartLabel: { fontSize: 13, color: "#64748B" },
  chartValue: { fontSize: 24, fontWeight: "700", color: "#0F172A" },

  chartLegend: {
    flexDirection: "row",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: { fontSize: 13, color: "#64748B" },

  quickAccessGrid: {
    paddingHorizontal: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  navCard: {
    width: (width - 52) / 2,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },

  navIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  navTitle: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  navSubtitle: { fontSize: 12, color: "#64748B" },
  navArrow: { position: "absolute", bottom: 16, right: 16 },

  bottomSpace: { height: 100 },
});
