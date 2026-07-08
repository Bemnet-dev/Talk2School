import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { useState } from "react";
import {
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  View,
} from "react-native";
import { useUser } from "../../UserContext"; // adjust path if needed

import API_BASE from "../../../config";

const ParentLoginScreen = () => {
  const navigation = useNavigation();
  const { setUser, setHomeroomTeacher } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    let valid = true;
    if (!email) {
      setEmailError("Email or phone number is required.");
      valid = false;
    }
    if (!password) {
      setPasswordError("Password is required.");
      valid = false;
    }
    if (!valid) return;

    setIsLoading(true); // <-- Start loading
    setEmailError("");
    setPasswordError("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/parent/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setPasswordError(data.error || "Login failed");
        setIsLoading(false); // <-- Stop loading on error
        return;
      }
      setUser(data.student);
      setHomeroomTeacher(data.homeroomTeacher || null);

      navigation.navigate("ParentApp");
    } catch (error) {
      setPasswordError("Network error");
    }
    setIsLoading(false); // <-- Stop loading on success or after catch
  };

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.headerContainer}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#00645F"
          style={styles.backIcon}
          onPress={() => navigation.goBack()}
        />
      </View>
      <Text style={styles.title}>Login as Parent</Text>
      {/* Subtitle */}
      <Text style={styles.subtitle}>
        Get chatting with family today by signing up for our app!
      </Text>

      {/* Input Fields */}
      <Text style={styles.inputLabel}>Email / Phone no</Text>
      <TextInput
        style={styles.input}
        placeholder="abc@gmail.com"
        placeholderTextColor="#888"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (text) setEmailError("");
        }}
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
        onPress={() => navigation.navigate("ParentForgotPassword")}
      >
        <Text style={styles.forgotPassword}>Forget Password?</Text>
      </TouchableOpacity>
      {/* Sign In Button */}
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

      {/* Sign Up Link */}
      <TouchableOpacity onPress={() => navigation.navigate("ParentSignUp")}>
        <Text style={styles.signUpLink}>
          Don&apos;t have an account?{" "}
          <Text style={styles.signUpText}>Sign Up</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
};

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
  passwordContainer: {
    flexDirection: "column", // Keep layout as column
    alignItems: "flex-start", // Align Forget Password to the left
    width: "100%", // Ensure full width for alignment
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

export default ParentLoginScreen;
