import React, { useState, useContext } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { TextInput, Button, Text, ActivityIndicator } from "react-native-paper";
import { Picker } from "@react-native-picker/picker";
import * as Location from "expo-location";
import { AuthContext } from "../context/AuthContext";

const DEPARTMENTS = [
  "Sanitation",
  "Roads & Infrastructure",
  "Electricity",
  "Water Supply",
  "Green Spaces",
  "Traffic Management",
];

export default function RegisterScreen({ navigation }) {
  const { register } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !department) {
      Alert.alert("Missing Fields", "Please fill all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required.");
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      await register(email, password, department, location);

      Alert.alert("Success", "Registration successful! Please login.");
      navigation.navigate("Login");
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Registration failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Staff Registration</Text>

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            placeholder="Enter your email"
            outlineColor="#242323ff"
            activeOutlineColor="#090909ff"
            textColor="#282727ff"
            placeholderTextColor="#888"
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            style={styles.input}
            placeholder="Enter your password"
            outlineColor="#000"
            activeOutlineColor="#000"
            textColor="#000"
            placeholderTextColor="#888"
          />

          <TextInput
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            secureTextEntry
            style={styles.input}
            placeholder="Confirm your password"
            outlineColor="#000"
            activeOutlineColor="#000"
            textColor="#000"
            placeholderTextColor="#888"
          />

          <Text style={{ marginBottom: 8, fontWeight: "600", color: "#000" }}>
            Department
          </Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={department}
              onValueChange={(itemValue) => setDepartment(itemValue)}
              style={{color: "#000"}}
            >
              <Picker.Item label="Select Department" value="" />
              {DEPARTMENTS.map((dep) => (
                <Picker.Item key={dep} label={dep} value={dep} />
              ))}
            </Picker>
          </View>

          <Button
            mode="contained"
            onPress={handleRegister}
            disabled={loading}
            style={styles.button}
            contentStyle={{ paddingVertical: 6 }}
            labelStyle={{ color: "#000", fontWeight: "600" }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {loading && (
                <ActivityIndicator
                  animating={true}
                  color="#000"
                  style={{ marginRight: 8 }}
                />
              )}
              <Text style={{ color: "#000", fontWeight: "600" }}>
                {loading ? "Registering..." : "Register"}
              </Text>
            </View>
          </Button>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.loginText}>
              <Text style={{ color: "#000" }}>Already have an account? </Text>
              <Text style={{ color: "#1E90FF", fontWeight: "600", textAlign: "center" }}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F4F8",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    minWidth: 350,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 25,
    color: "#0e0e0dff",
    textAlign: "center",
  },
  input: {
    marginBottom: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    marginBottom: 16,
    backgroundColor: "#fff",
     height: 55,
  },
  button: {
    backgroundColor: "#1E90FF",
    borderRadius: 10,
    marginTop: 5,
  },
  loginButton: {
    textAlign: "center",
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 20,
  },
  loginText: {
    textAlign: "center",
    fontSize: 16,
  },
});
