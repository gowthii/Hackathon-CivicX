import React, { useState } from "react";
import { View, TouchableOpacity,StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { TextInput, Button, Text, ActivityIndicator } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../api/api";
import { BASE_URL } from "../utils/constants";

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if ( !email || !password ) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await API.post(`${BASE_URL}/auth/signup`, {  email, password });

      const { token } = res.data;
      await AsyncStorage.setItem("token", token);

      navigation.reset({
        index: 0,
        routes: [{ name: "Home" }],
      });
    } catch (err) {
      console.log("Registration error:", err.message);
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
    <View style={styles.card}>
      <Text  style={styles.title}>
        Create Account
      </Text>

      <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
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


      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Button
          mode="contained"
          onPress={handleRegister}
          disabled={loading}
          style={styles.button}
          contentStyle={{ paddingVertical: 6 }}
          labelStyle={{ color: "#000000", fontWeight: "600" }}
        >
          <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center" }}>
            {loading && <ActivityIndicator animating={true} color="#000" style={{ marginRight: 8 }} />}
            <Text style={{ color: "#000", fontWeight: "600" }}>Register</Text>
          </View>
      </Button>

      <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate("Login")}
      >
        <View style={{ alignItems: "center", marginTop: 20 }}>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginText}>
              <Text style={{ color: "#000" }}>Already have an account? </Text>
              <Text style={{ color: "#1E90FF", fontWeight: "600" }}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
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
  errorText: {
    color: "red",
    marginBottom: 15,
    fontSize: 14,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#1E90FF", // blue background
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
