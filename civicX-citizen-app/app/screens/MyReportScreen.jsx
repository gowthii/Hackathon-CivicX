import React, { useEffect, useState } from "react";
import { View, FlatList, RefreshControl, Image, StyleSheet } from "react-native";
import { Text, Card, ActivityIndicator } from "react-native-paper";
import API from "../api/api";
import { BASE_URL } from "../utils/constants";

export default function MyReportsScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await API.get(`${BASE_URL}/issues/my`);
      setReports(res.data);
    } catch (err) {
      console.log(" Error fetching reports:", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const getStatusStyle = (status) => {
    switch (status.toLowerCase()) {
      case "pending":
        return {
          backgroundColor: "#FEE2E2", 
          borderColor: "#DC2626",
          textColor: "#B91C1C", 
        };
      case "assigned":
        return {
          backgroundColor: "#DCFCE7", 
          borderColor: "#7577d6ff", 
          textColor: "#2e0b98ff", 
        };
      case "resolved":
        return {
          backgroundColor: "#D1FAE5", 
          borderColor: "#059669", 
          textColor: "#065F46", 
        };
      case "in progress":
        return {
          backgroundColor: "#DBEAFE", 
          borderColor: "#1D4ED8", 
          textColor: "#1E3A8A", 
        };
      default:
        return {
          backgroundColor: "#F3F4F6",
          borderColor: "#9CA3AF",
          textColor: "#4B5563",
        };
    }
  };

  if (loading)
    return <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#1E90FF" />;

  return (
      <View style={styles.container}>
        <FlatList
          data={reports}
          keyExtractor={(item) => item._id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchReports} />}
          renderItem={({ item }) => {
            const { backgroundColor, borderColor, textColor } = getStatusStyle(item.status);
            return (
              <Card style={styles.card} elevation={4}>
                {/* Image */}
                {item.image && (
                  <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
                )}

                <Card.Content style={styles.cardContent}>
                  <View style={styles.header}>
                    <Text style={styles.issueType}>{item.issueType}</Text>

                    {/* ✅ Beautiful status badge */}
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor,
                          borderColor,
                        },
                      ]}
                    >
                      <Text style={[styles.statusText, { color: textColor }]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.description}>{item.description}</Text>
                </Card.Content>
              </Card>
            );
          }}
        />
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 12,
  },
  card: {
    marginVertical: 8,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  image: {
    width: "100%",
    height: 180,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cardContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  issueType: {
    fontWeight: "700",
    fontSize: 16,
    color: "#1F2937",
    flexShrink: 1,
    maxWidth: "70%",
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  statusText: {
    fontWeight: "700",
    fontSize: 12,
    textTransform: "uppercase",
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
  },
});