import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

export default function TaskCard({ task, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      {task.image ? (
        <Image source={{ uri: task.image }} style={styles.image} resizeMode="cover" />
      ) : null}

      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {task.description}
        </Text>
        <Text style={styles.status}>
          Status:{" "}
          <Text style={styles.statusValue}>{task.status?.toUpperCase() || "N/A"}</Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#1976D2",
    flexDirection: "row",
  },
  image: {
    width: 80,
    height: 80,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  textContainer: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0D47A1",
    marginBottom: 4,
  },
  status: {
    fontSize: 13,
    color: "#424242",
  },
  statusValue: {
    color: "#D32F2F",
    fontWeight: "600",
  },
});
