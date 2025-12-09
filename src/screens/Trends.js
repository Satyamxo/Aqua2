import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

export default function Trends() {
  const [monthlyLevels, setMonthlyLevels] = useState([]);
  const [seasonalData, setSeasonalData] = useState({
    summer: [],
    monsoon: [],
    winter: [],
  });
  const [rechargeData, setRechargeData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    setMonthlyLevels([
      12.5, 12.45, 12.48, 12.52, 12.55, 12.6, 12.58, 12.53, 12.5, 12.47, 12.46, 12.5,
    ]);
    setSeasonalData({
      summer: [12.6, 12.58, 12.55, 12.52],
      monsoon: [12.4, 12.43, 12.46, 12.5],
      winter: [12.55, 12.53, 12.52, 12.5],
    });
    setRechargeData([8, 10, 9, 6, 4, 3, 2, 3, 5, 7, 9, 11]);
  }

  const avgLevel =
    monthlyLevels.length > 0
      ? (monthlyLevels.reduce((a, b) => a + b, 0) / monthlyLevels.length).toFixed(2)
      : "--";

  const levelTrend =
    monthlyLevels.length > 1
      ? monthlyLevels[monthlyLevels.length - 1] < monthlyLevels[0]
        ? "Rising Water Table"
        : monthlyLevels[monthlyLevels.length - 1] > monthlyLevels[0]
        ? "Falling Water Table"
        : "Stable Levels"
      : "Insufficient Data";

  const trendStatus =
    levelTrend === "Rising Water Table"
      ? "positive"
      : levelTrend === "Falling Water Table"
      ? "negative"
      : "neutral";

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerSection}>
        <Text style={styles.header}>Groundwater Trends</Text>
        <Text style={styles.subheader}>Annual Analysis & Insights</Text>
      </View>

      {/* Hero Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.primaryStat]}>
          <View style={styles.statIconCircle}>
            <Text style={styles.statIcon}>💧</Text>
          </View>
          <Text style={styles.statLabel}>Average Level</Text>
          <Text style={styles.statValue}>{avgLevel}</Text>
          <Text style={styles.statUnit}>meters</Text>
        </View>

        <View style={[styles.statCard, styles[`${trendStatus}Stat`]]}>
          <View style={[styles.trendBadge, styles[`${trendStatus}Badge`]]}>
            <Text style={styles.trendIcon}>
              {trendStatus === "positive" ? "↑" : trendStatus === "negative" ? "↓" : "→"}
            </Text>
          </View>
          <Text style={styles.statLabel}>Status</Text>
          <Text style={[styles.trendText, styles[`${trendStatus}Text`]]}>
            {levelTrend}
          </Text>
        </View>
      </View>

      {/* Monthly Water Level Trend */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Monthly Water Level</Text>
            <Text style={styles.cardSubtitle}>12-month trend analysis</Text>
          </View>
          <View style={styles.legendDot} />
        </View>
        <BarChart
          data={monthlyLevels}
          labels={["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]}
          unit="m"
          barColor="#0EA5E9"
          showValues={true}
        />
      </View>

      {/* Seasonal Comparison */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Seasonal Patterns</Text>
            <Text style={styles.cardSubtitle}>Weekly trends by season</Text>
          </View>
        </View>
        <SeasonRow
          label="Summer"
          color="#F59E0B"
          values={seasonalData.summer}
          emoji="☀️"
        />
        <SeasonRow
          label="Monsoon"
          color="#10B981"
          values={seasonalData.monsoon}
          emoji="🌧️"
        />
        <SeasonRow
          label="Winter"
          color="#6366F1"
          values={seasonalData.winter}
          emoji="❄️"
        />
      </View>

      {/* Monthly Recharge */}
      <View style={[styles.card, styles.lastCard]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Groundwater Recharge</Text>
            <Text style={styles.cardSubtitle}>Monthly recharge estimate</Text>
          </View>
        </View>
        <BarChart
          data={rechargeData}
          labels={["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]}
          unit="mm"
          barColor="#8B5CF6"
          showValues={false}
        />
      </View>
    </ScrollView>
  );
}

/* ---------- Components ---------- */

function BarChart({ data, labels, unit, barColor, showValues }) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <View style={styles.chartWrapper}>
      <View style={styles.barContainer}>
        {data.map((v, i) => {
          const hPercent = ((v - min) / range) * 100 || 10;
          return (
            <View key={i} style={styles.barColumn}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${hPercent}%`,
                      backgroundColor: barColor,
                    },
                  ]}
                />
              </View>
              {showValues && <Text style={styles.barValue}>{v}</Text>}
              <Text style={styles.barLabel}>{labels?.[i] || ""}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.chartUnit}>Values in {unit}</Text>
    </View>
  );
}

function SeasonRow({ label, color, values, emoji }) {
  if (!values || values.length === 0) return null;

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  return (
    <View style={styles.seasonRow}>
      <View style={styles.seasonHeader}>
        <Text style={styles.seasonEmoji}>{emoji}</Text>
        <Text style={styles.seasonLabel}>{label}</Text>
      </View>
      <View style={styles.seasonBars}>
        {values.map((v, i) => {
          const widthPercent = ((v - min) / range) * 100 || 20;
          return (
            <View key={i} style={styles.seasonBarWrapper}>
              <View style={styles.seasonBarTrack}>
                <View
                  style={[
                    styles.seasonBarFill,
                    {
                      width: `${widthPercent}%`,
                      backgroundColor: color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.seasonValue}>{v}m</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  headerSection: {
    padding: 24,
    paddingBottom: 16,
  },
  header: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.5,
  },
  subheader: {
    fontSize: 15,
    color: "#64748B",
    marginTop: 4,
    fontWeight: "500",
  },

  // Stats Grid
  statsGrid: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  primaryStat: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E0F2FE",
  },
  positiveStat: {
    backgroundColor: "#ECFDF5",
  },
  negativeStat: {
    backgroundColor: "#FEF2F2",
  },
  neutralStat: {
    backgroundColor: "#F8FAFC",
  },
  statIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 24,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 36,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -1,
  },
  statUnit: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 2,
    fontWeight: "500",
  },
  trendBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 12,
  },
  positiveBadge: {
    backgroundColor: "#D1FAE5",
  },
  negativeBadge: {
    backgroundColor: "#FEE2E2",
  },
  neutralBadge: {
    backgroundColor: "#E2E8F0",
  },
  trendIcon: {
    fontSize: 20,
    fontWeight: "bold",
  },
  trendText: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 4,
  },
  positiveText: {
    color: "#059669",
  },
  negativeText: {
    color: "#DC2626",
  },
  neutralText: {
    color: "#64748B",
  },

  // Cards
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 20,
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  lastCard: {
    marginBottom: 32,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#0EA5E9",
  },

  // Bar Chart
  chartWrapper: {
    marginTop: 8,
  },
  barContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 140,
    paddingHorizontal: 4,
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    height: "100%",
  },
  barTrack: {
    width: "70%",
    height: "75%",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: 8,
    minHeight: 4,
  },
  barValue: {
    fontSize: 10,
    fontWeight: "600",
    color: "#475569",
    marginTop: 6,
  },
  barLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
    fontWeight: "600",
  },
  chartUnit: {
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "right",
    marginTop: 12,
    fontWeight: "500",
  },

  // Season Row
  seasonRow: {
    marginBottom: 20,
  },
  seasonHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  seasonEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  seasonLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  seasonBars: {
    gap: 8,
  },
  seasonBarWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  seasonBarTrack: {
    flex: 1,
    height: 32,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    overflow: "hidden",
  },
  seasonBarFill: {
    height: "100%",
    borderRadius: 10,
    minWidth: 8,
  },
  seasonValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginLeft: 12,
    minWidth: 40,
  },
});