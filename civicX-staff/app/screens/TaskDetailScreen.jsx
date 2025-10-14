import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Image } from "react-native";
import { Text, Button, Card, Divider } from "react-native-paper";
import Statusdd from "../components/Statusdd";
import api from "../api/api";
import { BASE_URL } from "../constants/constant";

export default function TaskDetailsScreen({ route, navigation }) {
  const { task } = route.params;
  const [status, setStatus] = useState(task.status || "Pending");

  const updateStatus = async () => {
    try {
      console.log("taskId", task._id);
      await api.put(`${BASE_URL}/staff/issues/${task._id}/update`, { status });
      alert("Status updated successfully!");
      navigation.goBack();
    } catch (err) {
      console.log(err);
      alert("Failed to update status");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        {task.image && (
          <Image
            source={{ uri: task.image }}
            style={styles.image}
            resizeMode="cover"
          />
        )}
        <Card.Content>
          <Text style={styles.title}>Task Details</Text>
          <Divider style={styles.divider} />
          <Text style={styles.text}>
            <Text style={styles.label}>Description: </Text>
            {task.description || "No description provided"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Type: </Text>
            {task.issueType || "General"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Location: </Text>
            Lat {task.locationDetails.latitude}, Lng{" "}
            {task.locationDetails.longitude}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.label}>Current Status: </Text>
            {status}
          </Text>
        </Card.Content>
      </Card>

      <View style={styles.statusContainer}>
        <Text style={styles.subtitle}>Update Status</Text>
        <Statusdd status={status} onChangeStatus={setStatus} />
        <Button
          mode="contained"
          onPress={updateStatus}
          style={styles.updateButton}
          labelStyle={styles.buttonLabel}
        >
          Update
        </Button>
        <Button
          mode="outlined"
          style={styles.mapButton}
          labelStyle={styles.buttonLabel}
          onPress={() =>
            navigation.navigate("Map", {
              latitude: task.locationDetails.latitude,
              longitude: task.locationDetails.longitude,
            })
          }
        >
          View on Map
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f2f6ff", 
    padding: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  image: {
    width: "100%",
    height: 220,
  },
  title: {
    fontSize: 22,
    paddingTop: 1,  
    
    fontWeight: "100",
    color: "#125bc7ff",
    marginBottom: 10,
    textAlign: "center",
  },
  divider: {
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: "#333",
    marginBottom: 8,
  },
  label: {
    fontWeight: "600",
    color: "#1976D2",
  },
  statusContainer: {
    marginTop: 30,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    elevation: 3,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0D47A1",
    marginBottom: 12,
  },
  updateButton: {
    backgroundColor: "#1976D2",
    borderRadius: 10,
    marginTop: 16,
  },
  mapButton: {
    borderColor: "#1976D2",
    borderWidth: 1.5,
    borderRadius: 10,
    marginTop: 12,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
});
