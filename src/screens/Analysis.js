import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
  TouchableOpacity,
  Dimensions,
} from "react-native";

import BottomBar from "../components/BottomBar";
import { getDWLRStations, getStationData } from "../api/dwlrApi";

const { width } = Dimensions.get("window");

export default function Analysis({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState([]);
  const [analysis, setAnalysis] = useState({
    totalStations: 0,
    stationStats: [],
    improving: [],
    declining: [],
    stable: [],
  });

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const loadAnalysis = useCallback(async () => {
    setLoading(true);

    const st = await getDWLRStations();
    let stationStats = [];

    for (let s of st) {
      const details = await getStationData(s.id);

      if (!details || !details.data || details.data.length < 2) continue;

      const levels = details.data.map((x) => x.level);
      const avg = levels.reduce((a, b) => a + b, 0) / levels.length;

      const diff = levels[levels.length - 1] - levels[0];

      let trend = "Stable";
      if (diff > 0.05) trend = "Improving";
      else if (diff < -0.05) trend = "Declining";

      stationStats.push({
        id: s.id,
        name: s.name,
        lat: s.lat,
        lon: s.lon,
        avgLevel: avg.toFixed(2),
        trend,
        diff: diff.toFixed(2),
      });
    }

    const improving = stationStats
      .filter((x) => x.trend === "Improving")
      .sort((a, b) => b.diff - a.diff)
      .slice(0, 5);

    const declining = stationStats
      .filter((x) => x.trend === "Declining")
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 5);

    const stable = stationStats.filter((x) => x.trend === "Stable");

    setStations(st);
    setAnalysis({
      totalStations: st.length,
      stationStats,
      improving,
      declining,
      stable,
    });

    setLoading(false);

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
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  function getTrendConfig(trend) {
    switch (trend) {
      case "Improving":
        return {
          color: "#10B981",
          bg: "rgba(16, 185, 129, 0.12)",
          icon: "↗",
        };
      case "Declining":
        return {
          color: "#EF4444",
          bg: "rgba(239, 68, 68, 0.12)",
          icon: "↘",
        };
      default:
        return {
          color: "#F59E0B",
          bg: "rgba(245, 158, 11, 0.12)",
          icon: "→",
        };
    }
  }

  const totalWithTrend =
    analysis.improving.length +
    analysis.declining.length +
    analysis.stable.length;

  const improvingPercent = totalWithTrend
    ? ((analysis.improving.length / totalWithTrend) * 100).toFixed(0)
    : 0;
  const decliningPercent = totalWithTrend
    ? ((analysis.declining.length / totalWithTrend) * 100).toFixed(0)
    : 0;
  const stablePercent = totalWithTrend
    ? ((analysis.stable.length / totalWithTrend) * 100).toFixed(0)
    : 0;

  return (
    <>
      {/* Aqua Light header instead of gradient */}
      <View style={styles.headerBg} />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0EA5E9" />
            <Text style={styles.loadingText}>Analyzing DWLR data...</Text>
          </View>
        ) : (
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* HEADER */}
            <View style={styles.heroSection}>
              <View style={styles.headerBadge}>
                <Text style={styles.badgeText}>ANALYTICS DASHBOARD</Text>
              </View>
              <Text style={styles.heroTitle}>Groundwater Analysis</Text>
              <Text style={styles.heroSubtitle}>
                Real-time insights from {analysis.totalStations} DWLR stations
              </Text>
            </View>
            {/* Stats Overview Cards */}
            <View style={styles.statsOverview}>
              {/* Total Stations Card */}
              <View style={styles.mainStatCard}>
                <View style={styles.mainStatSolid}>
                  <View style={styles.mainStatContent}>
                    <View style={styles.mainStatIcon}>
                      <Text style={styles.mainStatIconText}>📊</Text>
                    </View>
                    <View>
                      <Text style={styles.mainStatLabel}>Total Stations</Text>
                      <Text style={styles.mainStatValue}>
                        {analysis.totalStations}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.mainStatSubtext}>
                    Actively monitored locations
                  </Text>
                </View>
              </View>

              {/* Trend Cards Grid */}
              <View style={styles.trendGrid}>
                {/* Improving */}
                <View style={styles.trendCard}>
                  <View
                    style={[
                      styles.trendIconBox,
                      { backgroundColor: "rgba(16, 185, 129, 0.15)" },
                    ]}
                  >
                    <Text style={styles.trendIcon}>↗</Text>
                  </View>
                  <Text style={styles.trendValue}>{analysis.improving.length}</Text>
                  <Text style={styles.trendLabel}>Improving</Text>

                  <View style={styles.trendBar}>
                    <View
                      style={[
                        styles.trendBarFill,
                        {
                          width: `${improvingPercent}%`,
                          backgroundColor: "#10B981",
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.trendPercent}>{improvingPercent}%</Text>
                </View>

                {/* Declining */}
                <View style={styles.trendCard}>
                  <View
                    style={[
                      styles.trendIconBox,
                      { backgroundColor: "rgba(239, 68, 68, 0.15)" },
                    ]}
                  >
                    <Text style={styles.trendIcon}>↘</Text>
                  </View>
                  <Text style={styles.trendValue}>{analysis.declining.length}</Text>
                  <Text style={styles.trendLabel}>Declining</Text>

                  <View style={styles.trendBar}>
                    <View
                      style={[
                        styles.trendBarFill,
                        {
                          width: `${decliningPercent}%`,
                          backgroundColor: "#EF4444",
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.trendPercent}>{decliningPercent}%</Text>
                </View>

                {/* Stable */}
                <View style={styles.trendCard}>
                  <View
                    style={[
                      styles.trendIconBox,
                      { backgroundColor: "rgba(245, 158, 11, 0.15)" },
                    ]}
                  >
                    <Text style={styles.trendIcon}>→</Text>
                  </View>
                  <Text style={styles.trendValue}>{analysis.stable.length}</Text>
                  <Text style={styles.trendLabel}>Stable</Text>

                  <View style={styles.trendBar}>
                    <View
                      style={[
                        styles.trendBarFill,
                        {
                          width: `${stablePercent}%`,
                          backgroundColor: "#F59E0B",
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.trendPercent}>{stablePercent}%</Text>
                </View>
              </View>
            </View>

            {/* AI Insights */}
            {(analysis.declining[0] || analysis.improving[0]) && (
              <View style={styles.insightsCard}>
                <View style={styles.insightsHeader}>
                  <View style={styles.aiIconBox}>
                    <View style={styles.aiSolid}>
                      <Text style={styles.aiIcon}>✨</Text>
                    </View>
                  </View>

                  <View style={styles.insightsHeaderText}>
                    <Text style={styles.insightsTitle}>AI Insights</Text>
                    <Text style={styles.insightsSubtitle}>
                      Key findings from analysis
                    </Text>
                  </View>
                </View>

                <View style={styles.insightsList}>
                  {analysis.declining[0] && (
                    <View style={styles.insightItem}>
                      <View
                        style={[
                          styles.insightDot,
                          { backgroundColor: "#EF4444" },
                        ]}
                      />
                      <Text style={styles.insightText}>
                        <Text style={styles.insightBold}>Critical Alert: </Text>
                        {analysis.declining[0].name} shows maximum decline of{" "}
                        {Math.abs(analysis.declining[0].diff)}m
                      </Text>
                    </View>
                  )}

                  {analysis.improving[0] && (
                    <View style={styles.insightItem}>
                      <View
                        style={[
                          styles.insightDot,
                          { backgroundColor: "#10B981" },
                        ]}
                      />
                      <Text style={styles.insightText}>
                        <Text style={styles.insightBold}>Best Performance: </Text>
                        {analysis.improving[0].name} recorded highest improvement
                        of {analysis.improving[0].diff}m
                      </Text>
                    </View>
                  )}

                  <View style={styles.insightItem}>
                    <View
                      style={[styles.insightDot, { backgroundColor: "#0EA5E9" }]}
                    />
                    <Text style={styles.insightText}>
                      <Text style={styles.insightBold}>Dataset Coverage: </Text>
                      Analysis covers {analysis.totalStations} stations with
                      complete trend data.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Declining Stations */}
            {analysis.declining.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionHeaderLeft}>
                    <View
                      style={[
                        styles.sectionIconBox,
                        { backgroundColor: "rgba(239, 68, 68, 0.15)" },
                      ]}
                    >
                      <Text style={styles.sectionIconText}>⚠️</Text>
                    </View>

                    <View>
                      <Text style={styles.sectionTitle}>Critical Stations</Text>
                      <Text style={styles.sectionSubtitle}>
                        Top 5 declining levels
                      </Text>
                    </View>
                  </View>
                </View>

                {analysis.declining.map((st, i) => {
                  const config = getTrendConfig("Declining");

                  return (
                    <TouchableOpacity
                      key={i}
                      style={styles.stationCard}
                      activeOpacity={0.7}
                    >
                      <View style={styles.stationCardLeft}>
                        <View
                          style={[
                            styles.stationRank,
                            { backgroundColor: config.bg },
                          ]}
                        >
                          <Text
                            style={[styles.stationRankText, { color: config.color }]}
                          >
                            #{i + 1}
                          </Text>
                        </View>

                        <View style={styles.stationInfo}>
                          <Text style={styles.stationName}>{st.name}</Text>
                          <Text style={styles.stationAvg}>
                            Avg: {st.avgLevel}m
                          </Text>
                        </View>
                      </View>

                      <View style={styles.stationCardRight}>
                        <View
                          style={[
                            styles.trendBadge,
                            { backgroundColor: config.bg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.trendBadgeIcon,
                              { color: config.color },
                            ]}
                          >
                            {config.icon}
                          </Text>

                          <Text
                            style={[
                              styles.trendBadgeText,
                              { color: config.color },
                            ]}
                          >
                            {st.diff}m
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Improving Stations */}
            {analysis.improving.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionHeaderLeft}>
                    <View
                      style={[
                        styles.sectionIconBox,
                        { backgroundColor: "rgba(16, 185, 129, 0.15)" },
                      ]}
                    >
                      <Text style={styles.sectionIconText}>✅</Text>
                    </View>

                    <View>
                      <Text style={styles.sectionTitle}>Best Performers</Text>
                      <Text style={styles.sectionSubtitle}>
                        Top 5 improving levels
                      </Text>
                    </View>
                  </View>
                </View>

                {analysis.improving.map((st, i) => {
                  const config = getTrendConfig("Improving");

                  return (
                    <TouchableOpacity
                      key={i}
                      style={styles.stationCard}
                      activeOpacity={0.7}
                    >
                      <View style={styles.stationCardLeft}>
                        <View
                          style={[
                            styles.stationRank,
                            { backgroundColor: config.bg },
                          ]}
                        >
                          <Text
                            style={[styles.stationRankText, { color: config.color }]}
                          >
                            #{i + 1}
                          </Text>
                        </View>

                        <View style={styles.stationInfo}>
                          <Text style={styles.stationName}>{st.name}</Text>
                          <Text style={styles.stationAvg}>
                            Avg: {st.avgLevel}m
                          </Text>
                        </View>
                      </View>

                      <View>
                        <View
                          style={[
                            styles.trendBadge,
                            { backgroundColor: config.bg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.trendBadgeIcon,
                              { color: config.color },
                            ]}
                          >
                            {config.icon}
                          </Text>

                          <Text
                            style={[
                              styles.trendBadgeText,
                              { color: config.color },
                            ]}
                          >
                            {st.diff}m
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* All Stations Table */}
            {analysis.stationStats.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionHeaderLeft}>
                    <View
                      style={[
                        styles.sectionIconBox,
                        { backgroundColor: "rgba(14, 165, 233, 0.15)" },
                      ]}
                    >
                      <Text style={styles.sectionIconText}>📋</Text>
                    </View>

                    <View>
                      <Text style={styles.sectionTitle}>All Stations</Text>
                      <Text style={styles.sectionSubtitle}>
                        Complete dataset overview
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, { width: "50%" }]}>
                    Station
                  </Text>
                  <Text style={[styles.tableHeaderText, { width: "25%" }]}>
                    Level
                  </Text>
                  <Text
                    style={[
                      styles.tableHeaderText,
                      { width: "25%", textAlign: "right" },
                    ]}
                  >
                    Status
                  </Text>
                </View>

                {analysis.stationStats.map((st, i) => {
                  const config = getTrendConfig(st.trend);

                  return (
                    <View key={i} style={styles.tableRow}>
                      <Text style={[styles.tableCell, { width: "50%" }]}>
                        {st.name}
                      </Text>

                      <Text style={[styles.tableCell, { width: "25%" }]}>
                        {st.avgLevel}m
                      </Text>

                      <View
                        style={[
                          styles.tableTrendBadge,
                          { backgroundColor: config.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tableTrendText,
                            { color: config.color },
                          ]}
                        >
                          {config.icon} {st.trend}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
            {/* Summary Footer */}
            <View style={styles.summaryFooter}>
              <View style={styles.summarySolid}>
                <Text style={styles.summaryFooterTitle}>Analysis Summary</Text>

                <Text style={styles.summaryFooterText}>
                  This report analyzes {analysis.totalStations} DWLR monitoring
                  stations, identifying {analysis.declining.length} stations
                  requiring immediate attention and {analysis.improving.length}{" "}
                  stations showing positive groundwater trends.
                </Text>

                <View style={styles.summaryFooterDivider} />

                <Text style={styles.summaryFooterNote}>
                  💡 Data updated in real-time from CGWB monitoring network
                </Text>
              </View>
            </View>

            <View style={{ height: 120 }} />
          </Animated.View>
        )}
      </ScrollView>

      <BottomBar navigation={navigation} />
    </>
  );
}

/* ===================================================================
   MODERN STYLES (NO GRADIENTS, SOLID COLORS ONLY)
   =================================================================== */

const styles = StyleSheet.create({
  gradientBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    backgroundColor: "#0F172A",
  },

  container: {
    flex: 1,
    backgroundColor: "transparent",
  },

  contentContainer: {
    padding: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },

  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#94A3B8",
    fontWeight: "600",
  },

  /* HERO SECTION */
 heroSection: {
  marginBottom: 28,
  paddingTop: 10,
  backgroundColor: "#0F172A",   // ADD THIS
  padding: 20,                  // ADD THIS for spacing
  borderRadius: 16,             // optional (looks premium)
},

  headerBadge: {
    backgroundColor: "rgba(14, 165, 233, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(14, 165, 233, 0.3)",
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#7DD3FC",
    letterSpacing: 1.2,
  },

  heroTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
    marginBottom: 8,
    letterSpacing: -1,
  },

  heroSubtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "600",
    lineHeight: 22,
  },

  /* STATS OVERVIEW */
  statsOverview: {
    marginBottom: 24,
  },

  mainStatCard: {
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 8,
  },

  mainStatSolid: {
    backgroundColor: "#0284C7",
    padding: 24,
  },

  mainStatContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  mainStatIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },

  mainStatIconText: {
    fontSize: 28,
  },

  mainStatLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "700",
    marginBottom: 4,
  },

  mainStatValue: {
    fontSize: 40,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  mainStatSubtext: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "600",
  },

  /* TREND GRID */
  trendGrid: {
    flexDirection: "row",
    gap: 12,
  },

  trendCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  trendIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  trendIcon: {
    fontSize: 20,
  },

  trendValue: {
    fontSize: 28,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 4,
  },

  trendLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "700",
    marginBottom: 12,
  },

  trendBar: {
    height: 4,
    backgroundColor: "#F1F5F9",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 6,
  },

  trendBarFill: {
    height: "100%",
    borderRadius: 2,
  },

  trendPercent: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "700",
  },

  /* AI INSIGHTS */
  insightsCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  insightsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  aiIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    overflow: "hidden",
    marginRight: 14,
  },

  aiSolid: {
    width: "100%",
    height: "100%",
    backgroundColor: "#7C3AED",
    justifyContent: "center",
    alignItems: "center",
  },

  aiIcon: {
    fontSize: 24,
    color: "#fff",
  },

  insightsHeaderText: {
    flex: 1,
  },

  insightsTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  insightsSubtitle: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },

  insightsList: {
    gap: 14,
  },

  insightItem: {
    flexDirection: "row",
    gap: 12,
  },

  insightDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },

  insightText: {
    flex: 1,
    fontSize: 14,
    color: "#475569",
    lineHeight: 21,
  },

  insightBold: {
    fontWeight: "800",
    color: "#0F172A",
  },

  /* SECTIONS */
  section: {
    marginBottom: 24,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  sectionHeaderLeft: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },

  sectionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  sectionIconText: {
    fontSize: 20,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontSize: 13,
    color: "#64748B",
  },

  /* STATION CARDS */
  stationCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  stationCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },

  stationRank: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  stationRankText: {
    fontSize: 14,
    fontWeight: "800",
  },

  stationInfo: {
    flex: 1,
  },

  stationName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 3,
  },

  stationAvg: {
    fontSize: 12,
    color: "#64748B",
  },

  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },

  trendBadgeIcon: {
    fontSize: 14,
    fontWeight: "800",
  },

  trendBadgeText: {
    fontSize: 13,
    fontWeight: "800",
  },

  /* TABLE STYLE */
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },

  tableHeaderText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#475569",
  },

  tableRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  tableCell: {
    fontSize: 14,
    color: "#0F172A",
  },

  tableTrendBadge: {
    width: "25%",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignItems: "flex-end",
  },

  tableTrendText: {
    fontSize: 12,
    fontWeight: "800",
  },

  /* SUMMARY FOOTER */
  summaryFooter: {
    marginTop: 8,
    borderRadius: 18,
    overflow: "hidden",
  },

  summarySolid: {
    backgroundColor: "#F1F5F9",
    padding: 20,
  },

  summaryFooterTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },

  summaryFooterText: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 21,
  },

  summaryFooterDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 14,
  },

  summaryFooterNote: {
    fontSize: 13,
    color: "#64748B",
    fontStyle: "italic",
  },
});
