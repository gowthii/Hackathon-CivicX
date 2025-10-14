import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from '@react-native-picker/picker';
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useState } from "react";
import { Image, Modal, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Text, TextInput } from "react-native-paper";
import { createIssue } from "../api/issueApi";
import { BASE_URL } from "../utils/constants";

export default function ReportIssueScreen({ navigation }) {
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState(null);
  const [issueType, setIssueType] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(false);

  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [existingIssue, setExistingIssue] = useState(null);

  const issueOptions = [
    "Sanitation",
    "Roads & Infrastructure",
    "Electricity",
    "Water Supply",
    "Green Spaces",
    "Traffic Management",
    "Other"
  ];

  const checkDuplicateIssue = async (data, token) => {
    const res = await axios.post(
      `${BASE_URL}/issues/check-duplicate`,
      data,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return alert("Permission denied!");
    const loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
  };

  const submitIssue = async () => {
    if (!issueType) return alert("Please select an issue type");
    if (!location) return alert("Please capture your location");

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem("token");
      const geoLocation = {
        type: "Point",
        coordinates: [location.longitude, location.latitude]
      };

      const checkData = { geoLocation: JSON.stringify(geoLocation), issueType };
      const duplicate = await checkDuplicateIssue(checkData, token);

      if (duplicate.exists) {
        setExistingIssue(duplicate.issue);
        setShowDuplicateModal(true);
      } else {
        await uploadNewIssue(token, geoLocation);
      }
    } catch (err) {
      console.log("Issue submission error:", err);
      alert("Failed to submit issue.");
    } finally {
      setLoading(false);
    }
  };

  const uploadNewIssue = async (token, geoLocation) => {
    const data = new FormData();
    data.append("description", description);
    data.append("location", JSON.stringify(location));
    data.append("issueType", issueType);
    data.append("image", {
      uri: image,
      type: "image/jpeg",
      name: `issue_${Date.now()}.jpg`,
    });
    data.append("geoLocation", JSON.stringify(geoLocation));

    console.log("data", data);
    await createIssue(data, token);

    setConfirmation(true);
    setTimeout(() => {
      setConfirmation(false);
      navigation.goBack();
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>

        <Text style={styles.title}>Report an Issue</Text>
        <Text style={styles.subtitle}>Your feedback helps improve your community</Text>
      
      
      <Button
          mode="outlined"
          icon="camera"
          onPress={pickImage}
          textColor="#020203ff"
          style={styles.outlinedButton}
        >Capture Photo</Button>

        {image && (
          <View style={styles.previewContainer}>
            <Image source={{ uri: image }} style={styles.imagePreview} />
            <Text style={styles.successText}>Image Selected</Text>
          </View>
        )}


      <Button
          mode="outlined"
          icon="map-marker"
          onPress={getLocation}
          textColor="#0d0f15ff"
          style={styles.outlinedButton}
        >
          Get Location
        </Button>

      {location && <Text style={styles.successText}>Location Captured</Text>}

      <View style={styles.pickerContainer}>
          <Picker
            selectedValue={issueType}
            onValueChange={(itemValue) => setIssueType(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Select Issue Type" value="" />
            {issueOptions.map((option) => (
              <Picker.Item key={option} label={option} value={option} />
            ))}
          </Picker>
        </View>

      <TextInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          mode="outlined"
          style={styles.input}
          theme={{
            colors: {
              primary: "#0d0d0eff",       
              outline: "#CBD5E1",         
              placeholder: "#000000",     
              text: "#111827",            
            },
          }}
          outlineColor="#242323ff"        
        activeOutlineColor="#090909ff"   
        textColor="#282727ff"            
        placeholderTextColor="#888" 
        />

      <Button
          mode="contained"
          onPress={submitIssue}
          disabled={loading || confirmation}
          style={styles.submitButton}
          contentStyle={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: 8,
          }}
        >
          {loading ? (
            <View style={{ width: "100%", alignItems: "center" }}>
              <ActivityIndicator size="small" color="#000" />
            </View>
          ) : (
            "Submit Issue"
          )}
        </Button>

      {confirmation && (
          <Text style={styles.confirmationText}>Report submitted successfully!</Text>
        )}

      <Modal
        visible={showDuplicateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDuplicateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Similar Issue Detected</Text>

            {existingIssue?.image && (
              <Image
                source={{ uri: existingIssue.image }}
                style={styles.modalImage}
                resizeMode="cover"
              />
            )}

            <Text style={styles.modalDescription}>{existingIssue?.description}</Text>

            <View style={styles.modalButtons}>
              <Button
                mode="contained"
                onPress={async () => {
                  const token = await AsyncStorage.getItem("token");
                  const geoLocation = {
                    type: "Point",
                    coordinates: [location.longitude, location.latitude],
                  };
                  setShowDuplicateModal(false);
                  await uploadNewIssue(token, geoLocation);
                }}
              >
                It's Different
              </Button>

              <Button
                mode="outlined"
                onPress={() => {
                  setShowDuplicateModal(false);
                  navigation.goBack();
                }}
              >
                No, It's Same
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 25,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#2b59d5ff",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 20,
  },
  outlinedButton: {
    borderColor: "#212739ff",
    borderWidth: 1,
    marginBottom: 8,
    borderRadius: 12,
  },
  previewContainer: {
    alignItems: "center",
    marginVertical: 10,
  },
  imagePreview: {
    width: 120,
    height: 100,
    borderRadius: 10,
    marginBottom: 6,
  },
  successText: {
    color: "#16A34A",
    textAlign: "center",
    fontWeight: "600",
  },
  pickerContainer: {
    backgroundColor: "#f9fafbff",
    borderRadius: 14,
    borderWidth: 1.4,
    borderColor: "#1F2937", 
    marginVertical: 12,
    overflow: "hidden",
  },
  picker: {
    height: 60,
    color: "#111827",
    fontSize: 16,
    borderRadius: 16,
  },
  input: {
    marginVertical: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    minHeight: 140, 
  },
  submitButton: {
    backgroundColor: "#329a4cff",
    borderRadius: 12,
    color: "#120e0eff",
    marginTop: 12,
  },
  confirmationText: {
    textAlign: "center",
    color: "#16A34A",
    marginTop: 15,
    fontWeight: "600",
  },
  modalContainer: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "rgba(0,0,0,0.4)", 
},
modalContent: {
  width: "85%",
  backgroundColor: "#fff",
  borderRadius: 16,
  padding: 20,
  alignItems: "center",
  elevation: 8,
  shadowColor: "#000",
  shadowOpacity: 0.3,
  shadowRadius: 10,
},
modalTitle: {
  fontSize: 20,
  fontWeight: "700",
  color: "#1F2937",
  marginBottom: 12,
  textAlign: "center",
},
modalImage: {
  width: "100%",
  height: 180,
  borderRadius: 10,
  marginBottom: 10,
},
modalDescription: {
  fontSize: 15,
  color: "#374151",
  textAlign: "center",
  marginBottom: 16,
},
modalButtons: {
  flexDirection: "row",
  justifyContent: "space-between",
  width: "100%",
  gap: 2,
},

});
