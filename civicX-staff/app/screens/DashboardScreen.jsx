import React, { useEffect, useState } from "react";
import { FlatList, View, StyleSheet, Text, ActivityIndicator } from "react-native";
import TaskCard from "../components/TaskCard";
import axios from "axios";
import { BASE_URL } from "../constants/constant";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNotification } from "../context/NotificationContext";

export default function DashboardScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { expoPushToken, error } = useNotification();

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      const res = await axios.get(`${BASE_URL}/staff/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data || []);
    } catch (err) {
      console.log("Error fetching tasks:", err.message);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const sendTokenToBackend = async () => {
    try {
      if (!expoPushToken) return;
      const jwtToken = await AsyncStorage.getItem("token");
      if (!jwtToken) return;

      const res = await axios.post(
        `${BASE_URL}/staff/token`,
        { token: expoPushToken },
        { headers: { Authorization: `Bearer ${jwtToken}` } }
      );
      console.log("Push token saved successfully:", res.data);
    } catch (err) {
      console.log("Error sending token to backend:", err.message);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (expoPushToken) sendTokenToBackend();
  }, [expoPushToken]);

  if (error) {
    return <Text>{error.message}</Text>;
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0D47A1" />
        <Text style={styles.loadingText}>Fetching tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Assigned Tasks</Text>
      {tasks.length > 0 ? (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate("TaskDetails", { task: item })}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      ) : (
        <View style={styles.centerContainer}>
          <Text style={styles.noTaskText}>No tasks found</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f3f7ff",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0D47A1",
    marginBottom: 16,
    textAlign: "center",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#0D47A1",
    fontSize: 16,
  },
  noTaskText: {
    fontSize: 18,
    color: "#888",
    textAlign: "center",
  },
});
