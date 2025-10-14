import React, { useState, useContext } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import * as Location from "expo-location";
import { AuthContext } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required.");
        setLoading(false);
        return;
      }

      const success = await login(email, password);

      if (success) {
        console.log("Logged in Successfully");
      }

    } catch (err) {
      console.error(err);
      Alert.alert("Login Failed", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Login to continue</Text>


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

      <Button
          mode="contained"
          onPress={() => login(email, password)}
          style={styles.button}
          contentStyle={{ paddingVertical: 6 }}
      >
        Login
      </Button>

      <Text
          onPress={() => navigation.navigate("Register")}
          style={styles.link}
      >
          Don't have an account?{" "}
          <Text style={styles.linkHighlight}>Register</Text>
      </Text>
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f6ff",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1a1a1a",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#007AFF",
    borderRadius: 10,
    marginTop: 10,
  },
  forgotLink: {
    textAlign: "center",
    marginTop: 15,
    color: "#007AFF",
    fontWeight: "500",
    fontSize: 15,
  },
  link: {
    textAlign: "center",
    marginTop: 20,
    color: "#555",
    fontSize: 14,
  },
  linkHighlight: {
    color: "#007AFF",
    fontWeight: "bold",
  },
});

