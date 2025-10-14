import React, { useContext, useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Button, Text, ActivityIndicator } from "react-native-paper";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from '@react-native-picker/picker';

const { width } = Dimensions.get("window");

export default function HomeScreen({ navigation }) {
  const { logout, user } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState("All");
  
  const issueOptions = [
    "All",
    "Sanitation",
    "Roads & Infrastructure",
    "Electricity",
    "Water Supply",
    "Green Spaces",
    "Traffic Management",
  ];

  useEffect(() => {
    const loadReports = async () => {
      await fetchReports(selectedType);
    };
    loadReports();
  }, [selectedType]); 

  const fetchReports = async (type) => {
    try {
      setLoading(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return alert("Permission denied!");

      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;
      const res = await axios.get(
        `${BASE_URL}/issues/nearby?lat=${latitude}&lng=${longitude}&issueType=${selectedType}`
      );

      setReports(res.data);
    } catch (err) {
      console.log("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (issueId) => {
    try {
      const token = await AsyncStorage.getItem("token");
      
      const currentReport = reports.find(issue => issue._id === issueId);
      const userLiked = currentReport?.likes?.includes(user?._id || user?.id);
      
      let res;
      
      if (userLiked) {
        res = await axios.post(
          `${BASE_URL}/issues/${issueId}/unlike`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      } else {
        res = await axios.post(
          `${BASE_URL}/issues/${issueId}/like`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }

      setReports((prev) =>
        prev.map((issue) =>
          issue._id === issueId 
            ? { 
                ...issue, 
                likes: res.data.likes || res.data.likesCount 
              } 
            : issue
        )
      );
    } catch (err) {
      console.log("Like error:", err);
      alert("Error updating like. Please try again.");
    }
  };

  
  const hasUserLiked = (report) => {
    return report.likes?.includes(user?._id || user?.id);
  };

  const renderReport = ({ item }) => (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {item.image && <Image source={{ uri: item.image }} style={styles.image} />}
        <Text style={styles.desc}>{item.description}</Text>
        <View style={styles.likesContainer}>
          <TouchableOpacity 
            style={[
              styles.likeBtn, 
              hasUserLiked(item) ? styles.likedBtn : styles.notLikedBtn
            ]} 
            onPress={() => handleLike(item._id)}
          >
            <Text style={[
              styles.likeText,
              hasUserLiked(item) ? styles.likedText : styles.notLikedText
            ]}>
              {hasUserLiked(item) ? "Dislike" : "Like"} {item.likes?.length || 0}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topRight}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#DBEAFE", borderColor: "#1E3A8A" }]}
          onPress={() => navigation.navigate("ReportIssue")}
        >
          <Text style={[styles.actionBtnText, { color: "#3d52ddff" }]}>
            Add Report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#D1FAE5", borderColor: "#065F46" }]}
          onPress={() => navigation.navigate("MyReports")}
        >
          <Text style={[styles.actionBtnText, { color: "#065F46" }]}>My Reports</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedType}
          onValueChange={(itemValue) => setSelectedType(itemValue)}
          style={styles.picker}
        >
          {issueOptions.map((option) => (
            <Picker.Item key={option} label={option} value={option} />
          ))}
        </Picker>
      </View>

      {loading ? (
        <ActivityIndicator animating={true} size="large" color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => item._id}
          renderItem={renderReport}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={[styles.actionBtn, styles.logoutBtn, { backgroundColor: "#D1FAE5", borderColor: "#065F46" }]}
        onPress={logout}
      >
        <Text style={[styles.actionBtnText, { color: "#065F46" }]}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 40,
  },
  topRight: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginLeft: 10,
  },
  actionBtnText: {
    fontWeight: "700",
    fontSize: 14,
  },
  pickerContainer: {
    marginHorizontal: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    elevation: 2,
  },
  picker: {
    color: "#1F2937",
  },
  cardContainer: { alignItems: "center" },
  card: {
    width: width * 0.9,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 15,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 15,
    marginBottom: 10,
  },
  desc: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "500",
  },
  likesContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  likeBtn: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  likedBtn: {
    backgroundColor: "#FECACA",
    borderColor: "#DC2626",
  },
  notLikedBtn: {
    backgroundColor: "#DBEAFE",
    borderColor: "#3d52ddff",
  },
  likeText: {
    fontWeight: "700",
  },
  likedText: {
    color: "#DC2626",
  },
  notLikedText: {
    color: "#3d52ddff",
  },
  logoutBtn: {
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
    fontWeight: "700",
  },
});