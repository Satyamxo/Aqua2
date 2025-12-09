import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { getDWLRStations } from "../api/dwlrApi";
import BottomBar from "../components/BottomBar";

export default function Stations({ navigation }) {
  const [stations, setStations] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [displayed, setDisplayed] = useState([]); // pagination
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);

  const PAGE_SIZE = 10;

  useEffect(() => {
    loadStations();
  }, []);

  async function loadStations() {
    try {
      const data = await getDWLRStations();

      setStations(data);
      setFiltered(data);
      setDisplayed(data.slice(0, PAGE_SIZE)); // show first 10
    } catch (e) {
      console.log("STATION LOAD ERROR:", e);
    } finally {
      setLoading(false);
    }
  }

  function searchStations(text) {
    setSearchText(text);

    if (!text) {
      setFiltered(stations);
      setDisplayed(stations.slice(0, PAGE_SIZE));
      return;
    }

    const result = stations.filter((item) =>
      item.name.toLowerCase().includes(text.toLowerCase())
    );

    setFiltered(result);
    setDisplayed(result.slice(0, PAGE_SIZE));
  }

  function loadMore() {
    const current = displayed.length;
    const nextData = filtered.slice(0, current + PAGE_SIZE);
    setDisplayed(nextData);
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("StationDetail", { station: item })}
      activeOpacity={0.7}
    >
      <View style={styles.cardLeft}>
        <View style={styles.iconCircle}>
          <Icon name="location" size={20} color="#0EA5E9" />
        </View>
        <View style={styles.stationInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.stateRow}>
            <Icon name="pin-outline" size={14} color="#94A3B8" />
            <Text style={styles.state}>{item.state}</Text>
          </View>
        </View>
      </View>

      <View style={styles.levelBox}>
        <Icon name="water" size={18} color="#0EA5E9" />
        <View style={styles.levelTextBox}>
          <Text style={styles.level}>{item.level}</Text>
          <Text style={styles.levelUnit}>m</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Icon name="search-outline" size={48} color="#CBD5E1" />
      </View>
      <Text style={styles.emptyTitle}>No stations found</Text>
      <Text style={styles.emptyText}>
        Try adjusting your search to find what you're looking for
      </Text>
    </View>
  );

  return (
    <>
      <View style={styles.container}>

        {/* Loading Spinner */}
        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color="#0EA5E9" />
            <Text style={{ marginTop: 10, color: "#64748B" }}>Loading stations...</Text>
          </View>
        ) : (
          <>
            {/* Header */}
            <View style={styles.headerSection}>
              <Text style={styles.header}>DWLR Stations</Text>
              <Text style={styles.subheader}>
                {filtered.length}{" "}
                {filtered.length === 1 ? "station" : "stations"} available
              </Text>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <View style={styles.searchBox}>
                <Icon name="search-outline" size={20} color="#94A3B8" />
                <TextInput
                  style={styles.input}
                  placeholder="Search by station name..."
                  placeholderTextColor="#94A3B8"
                  onChangeText={searchStations}
                  value={searchText}
                />
                {searchText.length > 0 && (
                  <TouchableOpacity onPress={() => searchStations("")}>
                    <Icon name="close-circle" size={20} color="#94A3B8" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Stations List */}
            <FlatList
              data={displayed}
              keyExtractor={(item, index) => index.toString()}
              renderItem={renderItem}
              ListEmptyComponent={renderEmpty}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={
                displayed.length < filtered.length ? (
                  <TouchableOpacity
                    style={{
                      padding: 14,
                      backgroundColor: "#0EA5E9",
                      borderRadius: 12,
                      alignSelf: "center",
                      marginTop: 10,
                    }}
                    onPress={loadMore}
                  >
                    <Text style={{ color: "#fff", fontWeight: "600" }}>Load More</Text>
                  </TouchableOpacity>
                ) : null
              }
            />
          </>
        )}
      </View>

      <BottomBar navigation={navigation} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  // Header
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

  // Search
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "500",
  },

  // List
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },

  // Card
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  stationInfo: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },

  stateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  state: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },

  levelBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  levelTextBox: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  level: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0369A1",
  },
  levelUnit: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0369A1",
    marginLeft: 2,
  },

  // Empty state
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
});
