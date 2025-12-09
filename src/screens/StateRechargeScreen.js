import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
  ScrollView,
} from "react-native";

const STATES = [
  "Madhya Pradesh",
  "Uttar Pradesh",
  "Maharashtra",
  "Rajasthan",
  "Gujarat",
  "Bihar",
  "Punjab",
  "Haryana",
  "West Bengal",
  "Tamil Nadu",
];

export default function StateRechargeScreen() {
  const [stateA, setStateA] = useState(null);
  const [stateB, setStateB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compareData, setCompareData] = useState([]);

  const compareStates = async () => {
    if (!stateA || !stateB) {
      alert("Select both states!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://10.0.2.2:5000/state-recharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stateA, stateB }),
      });

      const json = await response.json();
      console.log("COMPARE JSON:", json);

      setCompareData(json.compare || []);
    } catch (error) {
      console.log("COMPARE API ERROR:", error);
    }
    setLoading(false);
  };

  const resetStates = () => {
    setStateA(null);
    setStateB(null);
    setCompareData([]);
  };

  const renderStateButton = (item, selected, setSelected) => (
    <TouchableOpacity
      style={[styles.stateButton, selected === item && styles.stateButtonSelected]}
      onPress={() => setSelected(item)}
      activeOpacity={0.8}
    >
      <Text style={[styles.stateButtonText, selected === item && styles.stateButtonTextSelected]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Groundwater Comparison</Text>
        <Text style={styles.headerSubtitle}>Compare state-wise groundwater data</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* State A Selection */}
        <View style={styles.selectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.labelBadge}>
              <Text style={styles.labelBadgeText}>A</Text>
            </View>
            <Text style={styles.cardTitle}>First State</Text>
          </View>

          <View style={styles.selectedDisplay}>
            <Text style={styles.selectedLabel}>Selected:</Text>
            <Text style={styles.selectedValue}>{stateA || "None"}</Text>
          </View>

          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={STATES}
            keyExtractor={(item) => item}
            renderItem={({ item }) => renderStateButton(item, stateA, setStateA)}
            contentContainerStyle={styles.stateList}
          />
        </View>

        {/* VS Divider */}
        <View style={styles.vsDivider}>
          <View style={styles.vsLine} />
          <Text style={styles.vsText}>VS</Text>
          <View style={styles.vsLine} />
        </View>

        {/* State B Selection */}
        <View style={styles.selectionCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.labelBadge, styles.labelBadgeB]}>
              <Text style={styles.labelBadgeText}>B</Text>
            </View>
            <Text style={styles.cardTitle}>Second State</Text>
          </View>

          <View style={styles.selectedDisplay}>
            <Text style={styles.selectedLabel}>Selected:</Text>
            <Text style={styles.selectedValue}>{stateB || "None"}</Text>
          </View>

          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={STATES}
            keyExtractor={(item) => item}
            renderItem={({ item }) => renderStateButton(item, stateB, setStateB)}
            contentContainerStyle={styles.stateList}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.compareButton, (!stateA || !stateB) && styles.buttonDisabled]}
            onPress={compareStates}
            disabled={!stateA || !stateB || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.compareButtonText}>Compare States</Text>
            )}
          </TouchableOpacity>

          {(stateA || stateB) && (
            <TouchableOpacity style={styles.resetButton} onPress={resetStates} activeOpacity={0.7}>
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Loading indicator */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Analyzing data...</Text>
          </View>
        )}

        {/* Results */}
        {compareData?.length > 0 && !loading && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsIcon}>📊</Text>
              <Text style={styles.resultsTitle}>Comparison Results</Text>
            </View>

            {compareData.map((item, index) => (
              <View style={styles.resultCard} key={index}>
                {/* State Header */}
                <View style={styles.resultHeader}>
                  <Text style={styles.stateName}>{item.state}</Text>
                  <View
                    style={[
                      styles.priorityBadge,
                      item.priority === "High" && styles.priorityHigh,
                      item.priority === "Medium" && styles.priorityMedium,
                      item.priority === "Low" && styles.priorityLow,
                    ]}
                  >
                    <Text style={styles.priorityText}>{item.priority}</Text>
                  </View>
                </View>

                {/* Metrics */}
                <View style={styles.metricsGrid}>
                  <View style={styles.metricBox}>
                    <View style={styles.metricHeader}>
                      <Text style={styles.metricIcon}>💧</Text>
                      <Text style={styles.metricLabel}>Storage Change</Text>
                    </View>
                    <Text style={styles.metricValue}>{item.delta_s.toFixed(2)}</Text>
                    <Text style={styles.metricUnit}>cubic meters</Text>
                  </View>

                  <View style={styles.metricBox}>
                    <View style={styles.metricHeader}>
                      <Text style={styles.metricIcon}>📏</Text>
                      <Text style={styles.metricLabel}>Head Change</Text>
                    </View>
                    <Text style={styles.metricValue}>{item.delta_h.toFixed(2)}</Text>
                    <Text style={styles.metricUnit}>meters</Text>
                  </View>

                  <View style={styles.metricBox}>
                    <View style={styles.metricHeader}>
                      <Text style={styles.metricIcon}>🗺️</Text>
                      <Text style={styles.metricLabel}>Area</Text>
                    </View>
                    <Text style={styles.metricValue}>
                      {(item.area_m2).toFixed(1)}
                    </Text>
                    <Text style={styles.metricUnit}>sq kilometers</Text>
                  </View>

                  <View style={styles.metricBox}>
                    <View style={styles.metricHeader}>
                      <Text style={styles.metricIcon}>⚖️</Text>
                      <Text style={styles.metricLabel}>Specific Yield</Text>
                    </View>
                    <Text style={styles.metricValue}>{item.specific_yield}</Text>
                    <Text style={styles.metricUnit}>ratio</Text>
                  </View>
                </View>

                {/* Analysis */}
                <View style={styles.analysisBox}>
                  <View style={styles.analysisHeader}>
                    <Text style={styles.analysisIcon}>💡</Text>
                    <Text style={styles.analysisTitle}>Analysis</Text>
                  </View>
                  <Text style={styles.analysisText}>{item.reason}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },

  header: {
    backgroundColor: "#2563EB",
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },

  headerSubtitle: {
    fontSize: 15,
    color: "#BFDBFE",
    fontWeight: "500",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
  },

  selectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  labelBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  labelBadgeB: {
    backgroundColor: "#10B981",
  },

  labelBadgeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },

  selectedDisplay: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  selectedLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 4,
  },

  selectedValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },

  stateList: {
    paddingVertical: 2,
  },

  stateButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  stateButtonSelected: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  stateButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },

  stateButtonTextSelected: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  vsDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },

  vsLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#E2E8F0",
  },

  vsText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#94A3B8",
    marginHorizontal: 16,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },

  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },

  compareButton: {
    flex: 1,
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  buttonDisabled: {
    backgroundColor: "#94A3B8",
    shadowOpacity: 0,
  },

  compareButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  resetButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  resetButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#64748B",
  },

  loadingContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
    marginBottom: 20,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "500",
    color: "#64748B",
  },

  resultsSection: {
    marginTop: 8,
  },

  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
  },

  resultsIcon: {
    fontSize: 28,
    marginRight: 10,
  },

  resultsTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },

  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: "#F1F5F9",
  },

  stateName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },

  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  priorityHigh: {
    backgroundColor: "#FEE2E2",
  },

  priorityMedium: {
    backgroundColor: "#FEF3C7",
  },

  priorityLow: {
    backgroundColor: "#D1FAE5",
  },

  priorityText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#DC2626",
  },

  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },

  metricBox: {
    flex: 1,
    minWidth: "47%",
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#2563EB",
  },

  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  metricIcon: {
    fontSize: 18,
    marginRight: 6,
  },

  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
  },

  metricValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 2,
  },

  metricUnit: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },

  analysisBox: {
    backgroundColor: "#EFF6FF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },

  analysisHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  analysisIcon: {
    fontSize: 20,
    marginRight: 8,
  },

  analysisTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E40AF",
    textTransform: "uppercase",
  },

  analysisText: {
    fontSize: 14,
    color: "#1E3A8A",
    lineHeight: 20,
    fontWeight: "500",
  },
});
