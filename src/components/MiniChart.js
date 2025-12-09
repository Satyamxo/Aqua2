import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";

export default function MiniChart({ data }) {
  const [selected, setSelected] = useState(null);

  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);

  return (
    <View style={styles.container}>
      {data.map((v, i) => {
        const height = ((v - min) / (max - min)) * 100 || 1;

        return (
          <TouchableOpacity
            key={i}
            onPress={() => setSelected({ index: i, value: v })}
            style={styles.barWrapper}
            activeOpacity={0.7}
          >
            {/* Show value above bar when selected */}
            {selected?.index === i && (
              <View style={styles.tooltip}>
                <Text style={styles.tooltipText}>{v} m</Text>
              </View>
            )}

            {/* Bar */}
            <Animated.View
              style={[
                styles.bar,
                {
                  height: `${height}%`,
                  backgroundColor:
                    selected?.index === i ? "#005bb5" : "#0077ff",
                },
              ]}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 140,
    backgroundColor: "#eaf3ff",
    borderRadius: 12,
    paddingHorizontal: 4,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
  },

  barWrapper: {
    alignItems: "center",
    width: 20,
  },

  bar: {
    width: 16,
    borderRadius: 10,
  },

  tooltip: {
    paddingVertical: 4,
    paddingHorizontal: 6,
    backgroundColor: "#0077ff",
    borderRadius: 6,
    marginBottom: 4,
  },

  tooltipText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});
