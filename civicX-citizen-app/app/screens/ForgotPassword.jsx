import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { TextInput, Button, Text, ActivityIndicator } from "react-native-paper";
import API from "../api/api";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleForgotPassword = async () => {
    if (!email) {
      setMessage("Please enter your registered email");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      const res = await API.post("/auth/forgot-password", { email });
      setMessage(res.data?.message || "Reset link sent to your email");
    } catch (err) {
      setMessage("Error: " + (err.response?.data?.message || err.message));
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

      <Text style={styles.title}>
        Forgot Password?
      </Text>


      <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          placeholder="Enter your registered email"
          outlineColor="#000"
          activeOutlineColor="#000"
          textColor="#000"
          placeholderTextColor="#888"
      />

      
      <Button
          mode="contained"
          onPress={handleForgotPassword}
          disabled={loading}
          style={styles.button}
          contentStyle={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: 6,
          }}
          labelStyle={{ color: "#000", fontWeight: "600" }}
      >
        {loading && <ActivityIndicator animating={true} color="#000" style={{ marginRight: 8 }} />}
        Send Reset Link
      </Button>

      {message ? (
          <Text style={styles.message}>{message}</Text>
        ) : null}

      <View style={{ alignItems: "center", marginTop: 20 }}>
          <Text>
            <Text style={{ color: "#000" }}>Remembered your password? </Text>
            <Text
              style={{ color: "#1E90FF", fontWeight: "600" }}
              onPress={() => navigation.navigate("Login")}
            >
              Back to Login
            </Text>
          </Text>
        </View>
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
    backgroundColor: "#fff",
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
    marginBottom: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#1E90FF",
    borderRadius: 10,
    marginTop: 5,
  },
  message: {
    marginTop: 15,
    color: "gray",
    fontSize: 14,
    textAlign: "center",
  },
});

