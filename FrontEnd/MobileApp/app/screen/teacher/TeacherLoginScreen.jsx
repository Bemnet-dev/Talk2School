import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { useState } from "react";
// import { ActivityIndicator } from "react-native";
import {
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";

import { useTeacher } from "../../UserContext";

import API_BASE from "../../../config";

// ...existing code...
const TeacherLoginScreen = () => {
  const navigation = useNavigation();
  const { setTeacher } = useTeacher();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    // Input validation
    let valid = true;
    if (!email) {
      setEmailError("Email is required.");
      valid = false;
    }
    if (!password) {
      setPasswordError("Password is required.");
      valid = false;
    }
    if (!valid) return;

    setIsLoading(true);
    setEmailError("");
    setPasswordError("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/teacher/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setPasswordError(data.error || "Login failed");
        return;
      }

      // Save teacher data to context/state
      setTeacher(data.teacher); // Assuming backend returns teacher data

      // Navigate to teacher app
      navigation.navigate("TeacherApp");
    } catch (error) {
      console.error("Login error:", error);
      setPasswordError("Network error - please try again");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.headerContainer}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#00645F"
          style={styles.backIcon}
          onPress={() => navigation.goBack()}
        />
      </View>

      <Text style={styles.title}>Login as Teacher</Text>
      <Text style={styles.subtitle}>
        Access your teaching account and manage your classes
      </Text>

      <Text style={styles.inputLabel}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="teacher@school.com"
        placeholderTextColor="#888"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (text) setEmailError("");
        }}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

      <Text style={styles.inputLabel}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (text) setPasswordError("");
        }}
      />
      {passwordError ? (
        <Text style={styles.errorText}>{passwordError}</Text>
      ) : null}

      <TouchableOpacity
        onPress={() => navigation.navigate("TeacherForgotPassword")}
      >
        <Text style={styles.forgotPassword}>Forgot Password?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.signInButton}
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.signInButtonText}>Sign In</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("TeacherSignUp")}>
        <Text style={styles.signUpLink}>
          Don&apos;t have an account?{" "}
          <Text style={styles.signUpText}>Sign Up</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// Keep your existing styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 20,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backIcon: {
    marginRight: 10,
  },
  title: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 15,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 17,
    color: "#888",
    textAlign: "center",
    marginBottom: 60,
    marginTop: 10,
    width: "90%",
    marginLeft: 10,
  },
  inputLabel: {
    fontSize: 16,
    color: "#333",
    marginBottom: 5,
  },
  input: {
    height: 48,
    borderColor: "#ddd",
    borderWidth: 1,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#f9f9f9",
    color: "#000",
  },
  forgotPassword: {
    color: "#00645F",
    fontSize: 14,
    textAlign: "right",
    marginBottom: 50,
    marginTop: -10,
  },
  signInButton: {
    backgroundColor: "#00645F",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    marginVertical: 20,
  },
  signInButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  signUpLink: {
    textAlign: "center",
    color: "#888",
    fontSize: 14,
  },
  signUpText: {
    color: "#00645F",
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    textAlign: "left",
    marginBottom: 5,
    marginTop: -10,
  },
});

export default TeacherLoginScreen;
