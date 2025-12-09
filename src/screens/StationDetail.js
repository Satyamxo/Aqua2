import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
// ❌ Removed expo-linear-gradient (not needed)
// import { LinearGradient } from "expo-linear-gradient";
import MiniChart from "../components/MiniChart";
import BottomBar from "../components/BottomBar";

const { width } = Dimensions.get("window");

export default function StationDetail({ route, navigation }) {
  const { station } = route.params || {}; // SAFE

  const [trendData, setTrendData] = useState([]);
  const [recharge, setRecharge] = useState("");
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  useEffect(() => {
    loadStationData();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]); // FIXED WARNING

  function loadStationData() {
    const fake = [12.5, 12.45, 12.4, 12.55, 12.6, 12.58, 12.52];
    setTrendData(fake);

    if (fake[fake.length - 1] < fake[0]) setRecharge("Increasing");
    else if (fake[fake.length - 1] > fake[0]) setRecharge("Declining");
    else setRecharge("Stable");
  }

  const trendPercent =
    trendData.length > 0
      ? (
          ((trendData[trendData.length - 1] - trendData[0]) /
            trendData[0]) *
          100
        ).toFixed(1)
      : 0;

  const getRechargeConfig = () => {
    switch (recharge) {
      case "Increasing":
        return {
          icon: "trending-up",
          color: "#10B981",
          gradient: ["#059669", "#10B981"],
          bg: "#ECFDF5",
          label: "Improving",
        };
      case "Declining":
        return {
          icon: "trending-down",
          color: "#EF4444",
          gradient: ["#DC2626", "#EF4444"],
          bg: "#FEF2F2",
          label: "Declining",
        };
      default:
        return {
          icon: "remove",
          color: "#6B7280",
          gradient: ["#4B5563", "#6B7280"],
          bg: "#F3F4F6",
          label: "Stable",
        };
    }
  };

  const rechargeConfig = getRechargeConfig();

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >

          {/* ✅ Replaced LinearGradient → View */}
          <View
            style={[
              styles.heroCard,
              { backgroundColor: "#0A2A43" },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.heroContent}>
              <View style={styles.locationBadge}>
                <Icon name="location" size={14} color="#60A5FA" />
                <Text style={styles.locationText}>
                  {station?.state || "Unknown"}
                </Text>
              </View>

              <Text style={styles.stationName}>
                {station?.name || "Unnamed Station"}
              </Text>

              <View style={styles.statusRow}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>
                  Active Station · Live Data
                </Text>
              </View>
            </View>

            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />
          </View>

          {/* Current Water Level */}
          <View style={styles.featuredCard}>
            {/* ❌ Removed LinearGradient */}
            <View
              style={[
                styles.levelGradient,
                { backgroundColor: "#0284C7" },
              ]}
            >
              <View style={styles.levelHeader}>
                <View>
                  <Text style={styles.levelLabel}>Current Water Level</Text>
                  <View style={styles.levelValueRow}>
                    <Text style={styles.levelValue}>
                      {station?.level || "--"}
                    </Text>
                    <Text style={styles.levelUnit}>meters</Text>
                  </View>
                </View>

                <View style={styles.levelIconWrapper}>
                  <Icon name="water" size={36} color="#FFFFFF" />
                </View>
              </View>

              {trendPercent !== 0 && (
                <View style={styles.trendBadge}>
                  <Icon
                    name={trendPercent > 0 ? "arrow-up" : "arrow-down"}
                    size={14}
                    color="#FFFFFF"
                  />
                  <Text style={styles.trendText}>
                    {Math.abs(trendPercent)}% from last week
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Stats unchanged */}
          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: rechargeConfig.bg },
              ]}
            >
              <View style={styles.statHeader}>
                <View
                  style={[
                    styles.statIconBox,
                    { backgroundColor: `${rechargeConfig.color}20` },
                  ]}
                >
                  <Icon
                    name={rechargeConfig.icon}
                    size={24}
                    color={rechargeConfig.color}
                  />
                </View>
              </View>
              <Text style={styles.statLabel}>Recharge Status</Text>
              <Text
                style={[
                  styles.statValue,
                  { color: rechargeConfig.color },
                ]}
              >
                {rechargeConfig.label}
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <View
                  style={[styles.statIconBox, { backgroundColor: "#EDE9FE" }]}
                >
                  <Icon name="analytics" size={24} color="#8B5CF6" />
                </View>
              </View>
              <Text style={styles.statLabel}>Data Points</Text>
              <Text style={[styles.statValue, { color: "#8B5CF6" }]}>
                {trendData.length} Days
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <View
                  style={[styles.statIconBox, { backgroundColor: "#DBEAFE" }]}
                >
                  <Icon name="stats-chart" size={24} color="#3B82F6" />
                </View>
              </View>
              <Text style={styles.statLabel}>Avg Level</Text>
              <Text style={[styles.statValue, { color: "#3B82F6" }]}>
                {trendData.length > 0
                  ? (
                      trendData.reduce((a, b) => a + b, 0) /
                      trendData.length
                    ).toFixed(2)
                  : "N/A"}
              </Text>
            </View>
          </View>

          

          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionGrid}>
            {/* First Button */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate("Trends")}
              activeOpacity={0.8}
            >
              {/* ❌ Remove gradient */}
              <View
                style={[
                  styles.actionGradient,
                  { backgroundColor: "#7C3AED" },
                ]}
              >
                <View style={styles.actionIconWrapper}>
                  <Icon name="stats-chart" size={28} color="#FFFFFF" />
                </View>
                <Text style={styles.actionTitle}>Full Trend</Text>
                <Text style={styles.actionSubtitle}>
                  View complete history
                </Text>
                <Icon
                  name="arrow-forward"
                  size={20}
                  color="rgba(255,255,255,0.8)"
                  style={styles.actionArrow}
                />
              </View>
            </TouchableOpacity>

            {/* Second Button */}
             <TouchableOpacity
    style={styles.actionCard}
    onPress={() => navigation.navigate("Prediction", { station })}
    activeOpacity={0.8}
  >
    <View
      style={[
                  styles.actionGradient,
                  { backgroundColor: "#059669" },
                ]}
    >
      <View style={styles.actionIconWrapper}>
        <Icon name="trending-up" size={28} color="#FFFFFF" />
      </View>
      <Text style={styles.actionTitle}>Prediction</Text>
      <Text style={styles.actionSubtitle}>
        AI forecast available
      </Text>
      <Icon
        name="arrow-forward"
        size={20}
        color="rgba(255,255,255,0.8)"
        style={styles.actionArrow}
      />
    </View>
  </TouchableOpacity>
          </View>

          {/* Prediction Button */}
          <TouchableOpacity
            style={styles.predictionButton}
            onPress={() => navigation.navigate("Prediction", { station })}
            activeOpacity={0.9}
          >
            <View
              style={[
                styles.predictionGradient,
                { backgroundColor: "#D97706" },
              ]}
            >
              <View style={styles.predictionContent}>
                <View style={styles.predictionLeft}>
                  <View style={styles.predictionIconBox}>
                    <Icon
                      name="trending-up"
                      size={24}
                      color="#F59E0B"
                    />
                  </View>
                  <View>
                    <Text style={styles.predictionTitle}>
                      AI Prediction
                    </Text>
                    <Text style={styles.predictionSubtitle}>
                      7-day forecast available
                    </Text>
                  </View>
                </View>
                <Icon
                  name="chevron-forward"
                  size={24}
                  color="#FFFFFF"
                />
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.infoBanner}>
            <Icon
              name="information-circle"
              size={20}
              color="#3B82F6"
            />
            <Text style={styles.infoText}>
              Data updated every 6 hours from DWLR sensors
            </Text>
          </View>

          <View style={{ height: 100 }} />
        </Animated.View>
      </ScrollView>

      <BottomBar navigation={navigation} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  heroCard: {
    padding: 24,
    paddingTop: 50,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: -20,
    overflow: "hidden",
    position: "relative",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  heroContent: {
    zIndex: 2,
  },
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(96, 165, 250, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  locationText: {
    color: "#BFDBFE",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  stationName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 8,
  },
  statusText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "500",
  },
  decorCircle1: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.05)",
    top: -50,
    right: -30,
  },
  decorCircle2: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.03)",
    bottom: -20,
    left: -20,
  },
  featuredCard: {
    marginHorizontal: 20,
    marginTop: 30,
    marginBottom: 20,
    borderRadius: 20,
    elevation: 8,
    shadowColor: "#0EA5E9",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  levelGradient: {
    padding: 24,
    borderRadius: 20,
  },
  levelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  levelLabel: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
    marginBottom: 8,
  },
  levelValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  levelValue: {
    fontSize: 48,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  levelUnit: {
    fontSize: 18,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "600",
    marginLeft: 8,
  },
  levelIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 16,
  },
  trendText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 6,
  },
  statsGrid: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  statHeader: {
    marginBottom: 12,
  },
  statIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  chartSection: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 2,
  },
  chartSubtitle: {
    fontSize: 13,
    color: "#64748B",
  },
  expandButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  chartBox: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  chartLegend: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginHorizontal: 20,
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  actionGradient: {
    padding: 20,
    minHeight: 140,
    position: "relative",
  },
  actionIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "500",
  },
  actionArrow: {
    position: "absolute",
    bottom: 20,
    right: 20,
  },
  predictionButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  predictionGradient: {
    padding: 20,
  },
  predictionContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  predictionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  predictionIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  predictionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  predictionSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "500",
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#3B82F6",
  },
  infoText: {
    fontSize: 13,
    color: "#1E40AF",
    marginLeft: 10,
    flex: 1,
    fontWeight: "500",
  },
});
