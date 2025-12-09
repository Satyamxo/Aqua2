import React, { useEffect, useState, useRef, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Animated } from "react-native";
import BottomBar from "../components/BottomBar";

/* ===========================================================
   MAIN PREDICTION SCREEN
   =========================================================== */
export default function Prediction({ navigation, route }) {
  const { station } = route.params || {};

  const [pastData, setPastData] = useState([]);
  const [futureData, setFutureData] = useState([]);
  const [avgPast, setAvgPast] = useState(null);
  const [avgFuture, setAvgFuture] = useState(null);

  const [risk, setRisk] = useState({
    label: "Loading...",
    color: "#0EA5E9",
    gradient: ["#0EA5E9", "#0284C7"],
    icon: "↗",
  });

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  /* ===========================================================
     NEW UPDATED ML-INTEGRATED generatePrediction()
     =========================================================== */
  const generatePrediction = useCallback(async () => {
    try {
      // ---- PAST 7 DAYS FAKE DATA ----
      const baseLevel =
        station && typeof station.level === "number" ? station.level : 12.5;

      const last7 = [];
      let val = baseLevel;

      for (let i = 0; i < 7; i++) {
        const noise = (Math.random() - 0.5) * 0.2;
        val = parseFloat((val + noise).toFixed(2));
        last7.push(val);
      }

      setPastData(last7);

      // ---- CALL BACKEND ML MODEL ----
      const response = await fetch("http://10.0.2.2:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: last7 }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.log("Backend returned error:", result);
        return;
      }

      console.log("ML Result:", result);

      const predicted = result.water_levels[result.water_levels.length - 1];


      // ---- FUTURE 7 DAYS BASED ON ML RESULT ----
      const next7 = [];
      let future = predicted;

      for (let i = 0; i < 7; i++) {
        const noise = (Math.random() - 0.5) * 0.1;
        future = parseFloat((future + noise).toFixed(2));
        next7.push(future);
      }

      setFutureData(next7);

      // ---- AVERAGE VALUES ----
      const avg1 = last7.reduce((a, b) => a + b, 0) / last7.length;
      const avg2 = next7.reduce((a, b) => a + b, 0) / next7.length;

      setAvgPast(avg1.toFixed(2));
      setAvgFuture(avg2.toFixed(2));

      // ---- RISK LOGIC ----
      const diff = avg2 - avg1;

      if (diff > 0.05) {
        setRisk({
          label: "Low Risk • Improving",
          color: "#10B981",
          gradient: ["#34D399", "#059669"],
          icon: "↗",
        });
      } else if (diff > -0.05) {
        setRisk({
          label: "Moderate Risk • Stable",
          color: "#F59E0B",
          gradient: ["#FBBF24", "#D97706"],
          icon: "→",
        });
      } else {
        setRisk({
          label: "High Risk • Declining",
          color: "#EF4444",
          gradient: ["#F87171", "#B91C1C"],
          icon: "↘",
        });
      }
    } catch (error) {
      console.log("Prediction error:", error);
    }
  }, [station]);

  /* ===========================================================
     RUN PREDICTION & START ANIMATION
     =========================================================== */
  useEffect(() => {
    generatePrediction();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generatePrediction]);

  const combined = [...pastData, ...futureData];
  const labels = [
    "D-6","D-5","D-4","D-3","D-2","D-1",
    "Today",
    "D+1","D+2","D+3","D+4","D+5","D+6","D+7",
  ];
  const futureStartIndex = pastData.length;

  return (
    <>
      {/* Aqua Blue Background */}
      <View style={styles.bgAquaLayer} />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* HEADER */}
          <View style={styles.headerSection}>
            <Text style={styles.headerTag}>AQUA FORECAST</Text>
            <Text style={styles.headerTitle}>Prediction & Insights</Text>

            {station && (
              <View style={styles.stationCard}>
                <View style={styles.stationDot}>
                  <Text style={styles.stationDotText}>📍</Text>
                </View>

                <View>
                  <Text style={styles.stationName}>{station.name}</Text>
                  <Text style={styles.stationState}>
                    {station.state || "Unknown location"}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* RISK CARD */}
          <View style={[styles.riskCard, { borderColor: risk.color }]}>
            <View
              style={[
                styles.riskBanner,
                { backgroundColor: risk.color + "22" },
              ]}
            >
              <Text style={styles.riskIcon}>{risk.icon}</Text>
              <Text style={[styles.riskTitle, { color: risk.color }]}>
                {risk.label}
              </Text>
            </View>

            {station?.level !== undefined && (
              <View style={styles.currentLevelBox}>
                <Text style={styles.currentLevelLabel}>Current Level</Text>
                <Text style={[styles.currentLevelValue, { color: risk.color }]}>
                  {station.level} m
                </Text>
              </View>
            )}
          </View>

          {/* STATS */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statHeading}>Last 7 Days Avg</Text>
              <Text style={styles.statValue}>{avgPast || "--"}</Text>
              <Text style={styles.statUnit}>meters</Text>

              <View style={styles.statDotRow}>
                <View
                  style={[styles.statColorDot, { backgroundColor: "#60A5FA" }]}
                />
                <Text style={styles.statTypeText}>Observed</Text>
              </View>
            </View>

            <View style={[styles.statCard, styles.statHighlight]}>
              <Text style={styles.statHeading}>Next 7 Days Avg</Text>
              <Text style={[styles.statValue, { color: "#0284C7" }]}>
                {avgFuture || "--"}
              </Text>
              <Text style={styles.statUnit}>meters</Text>

              <View style={styles.statDotRow}>
                <View
                  style={[styles.statColorDot, { backgroundColor: "#0284C7" }]}
                />
                <Text style={styles.statTypeText}>Predicted</Text>
              </View>
            </View>
          </View>

          {/* CHART */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={styles.chartTitle}>Trend Analysis</Text>
                <Text style={styles.chartSubtitle}>
                  14-day observed & predicted levels
                </Text>
              </View>

              <View style={styles.chartIconCircle}>
                <Text style={styles.chartIcon}>📊</Text>
              </View>
            </View>

            <CombinedBarChart
              data={combined}
              labels={labels}
              futureStartIndex={futureStartIndex}
            />
          </View>

          {/* INFO */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <Text style={styles.infoTitle}>How This Forecast Works</Text>
            </View>

            <Text style={styles.infoText}>
              This forecast uses short-term groundwater trends + ML prediction.
            </Text>

            <View style={styles.infoDivider} />

            <Text style={styles.infoText}>
              Production models use rainfall, recharge, extraction and soil data.
            </Text>
          </View>

          <View style={{ height: 120 }} />
        </Animated.View>
      </ScrollView>

      <BottomBar navigation={navigation} />
    </>
  );
}

/* ===========================================================
   BAR CHART COMPONENT
   =========================================================== */
function CombinedBarChart({ data, labels, futureStartIndex }) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <View style={chartStyles.chartContainer}>
      <View style={chartStyles.barRow}>
        {data.map((v, i) => {
          const hPercent = ((v - min) / range) * 100;
          const isFuture = i >= futureStartIndex;
          const isToday = i === futureStartIndex - 1;

          const aqua1 = isFuture ? "#0284C7" : "#60A5FA";
          const aqua2 = isFuture ? "#0369A1" : "#3B82F6";

          return (
            <View key={i} style={chartStyles.barWrapper}>
              <View
                style={[
                  chartStyles.barBackground,
                  isToday && chartStyles.todayBarOutline,
                ]}
              >
                <View
                  style={[
                    chartStyles.barFill,
                    { height: `${hPercent * 0.55}%`, backgroundColor: aqua1 },
                  ]}
                />
                <View
                  style={[
                    chartStyles.barFill,
                    { height: `${hPercent * 0.45}%`, backgroundColor: aqua2 },
                  ]}
                />
              </View>

              <Text
                style={[
                  chartStyles.barValue,
                  isToday && chartStyles.todayLabelColor,
                ]}
              >
                {v}
              </Text>

              <Text
                style={[
                  chartStyles.barLabel,
                  isToday && chartStyles.todayLabelColor,
                ]}
              >
                {labels[i]}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={chartStyles.legendRow}>
        <View style={chartStyles.legendItem}>
          <View
            style={[chartStyles.legendDot, { backgroundColor: "#60A5FA" }]}
          />
          <Text style={chartStyles.legendText}>Observed</Text>
        </View>

        <View style={chartStyles.legendItem}>
          <View
            style={[chartStyles.legendDot, { backgroundColor: "#0284C7" }]}
          />
          <Text style={chartStyles.legendText}>Predicted</Text>
        </View>
      </View>
    </View>
  );
}

/* ===========================================================
   MAIN UI STYLES
   =========================================================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F9FF",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  bgAquaLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 260,
    backgroundColor: "#0EA5E9",
    opacity: 0.25,
  },
  headerSection: {
    marginBottom: 24,
  },
  headerTag: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0284C7",
    marginBottom: 6,
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 20,
  },
  stationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0F2FE",
    padding: 16,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#0284C7",
  },
  stationDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#BAE6FD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  stationDotText: {
    fontSize: 22,
  },
  stationName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  stationState: {
    fontSize: 13,
    color: "#475569",
  },
  riskCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 24,
  },
  riskBanner: {
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  riskIcon: { fontSize: 24, marginRight: 8 },
  riskTitle: { fontSize: 18, fontWeight: "700" },
  currentLevelBox: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: "#F0F9FF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  currentLevelLabel: { fontSize: 13, color: "#475569" },
  currentLevelValue: { fontSize: 24, fontWeight: "800", marginTop: 4 },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    elevation: 2,
  },
  statHighlight: {
    borderWidth: 2,
    borderColor: "#0284C7",
  },
  statHeading: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 8,
  },
  statValue: { fontSize: 28, fontWeight: "800", color: "#0F172A" },
  statUnit: { fontSize: 12, color: "#94A3B8", marginBottom: 10 },
  statDotRow: { flexDirection: "row", alignItems: "center" },
  statColorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  statTypeText: {
    fontSize: 12,
    color: "#475569",
  },
  chartCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    elevation: 2,
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
    alignItems: "center",
  },
  chartTitle: { fontSize: 20, fontWeight: "800", color: "#0F172A" },
  chartSubtitle: { fontSize: 12, color: "#64748B" },
  chartIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
  },
  chartIcon: { fontSize: 20, color: "#0284C7" },
  infoCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#0284C7",
    marginBottom: 30,
  },
  infoHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  infoIcon: { fontSize: 20, marginRight: 8 },
  infoTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  infoText: { fontSize: 14, color: "#475569", lineHeight: 20, marginBottom: 10 },
  infoDivider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 10 },
});

/* ===========================================================
   CHART STYLES
   =========================================================== */
const chartStyles = StyleSheet.create({
  chartContainer: { marginTop: 10 },
  barRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  barWrapper: { flex: 1, alignItems: "center" },
  barBackground: {
    width: 20,
    height: 120,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: { width: "100%" },
  todayBarOutline: { borderColor: "#0284C7", borderWidth: 2 },
  barValue: { fontSize: 10, color: "#64748B", marginTop: 4 },
  barLabel: { fontSize: 10, color: "#94A3B8" },
  todayLabelColor: { color: "#0284C7", fontWeight: "700" },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 14,
  },
  legendItem: { flexDirection: "row", alignItems: "center", marginHorizontal: 10 },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },
});
