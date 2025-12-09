import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import MiniChart from "./MiniChart";

export default function ArtificialRechargeCard() {
  // Since no API, fixed sample values
  const [loading] = useState(false);
  const [total] = useState(0);       // default 0
  const [values] = useState([]);     // empty chart

  if (loading) {
    return (
      <View style={styles.card}>
        <ActivityIndicator size="large" color="#0077B6" />
        <Text style={styles.loadingText}>Loading recharge...</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconCircle, { backgroundColor: "#DCFCE7" }]}>
          <Icon name="water" size={28} color="#10B981" />
        </View>
        <Text style={styles.mainValue}>{total.toFixed(2)} m³</Text>
      </View>

      <Text style={styles.title}>Artificial Recharge</Text>

      <View style={{ marginTop: 12 }}>
        <MiniChart data={values} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },

  mainValue: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
  },

  title: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "500",
    color: "#64748B",
  },

  loadingText: {
    marginTop: 10,
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
  },
});
