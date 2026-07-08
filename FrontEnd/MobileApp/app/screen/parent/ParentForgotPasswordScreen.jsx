import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { useState } from "react";
import {
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import axios from "axios";
import API_BASE from "../../../config";

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email) {
      setEmailError("Email is required.");
      return;
    }
    setIsLoading(true);
    setEmailError("");
    try {
      await axios.post(`${API_BASE}/api/auth/parent/request-reset`, { email });
      navigation.navigate("ParentResetPassword", { email });
    } catch (error) {
      setEmailError(
        error.response?.data?.error || "Failed to send code. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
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
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Forget Password</Text>
      </View>
      {/* Subtitle */}
      <Text style={styles.subtitle}>
        Get chatting with family today by signing up for our app!
      </Text>

      {/* Input Field */}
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

      {/* Send Code Button */}
      <TouchableOpacity
        style={styles.sendCodeButton}
        onPress={handleSendCode}
        disabled={isLoading}
      >
        <Text style={styles.sendCodeButtonText}>
          {isLoading ? "Sending..." : "Send Code"}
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
    marginBottom: 50,
  },
  backIcon: {
    marginRight: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#00645F",
    textAlign: "center",
    flex: 1,
  },
  subtitle: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginBottom: 50,
    marginTop: -20,
  },
  inputLabel: {
    fontSize: 16,
    color: "#000",
    marginBottom: 10,
  },
  input: {
    height: 48,
    borderColor: "#ddd",
    borderWidth: 1,

    paddingHorizontal: 15,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  sendCodeButton: {
    backgroundColor: "#00645F",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    marginVertical: 20,
  },
  sendCodeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    textAlign: "left",
    marginBottom: 5,
    marginTop: -10,
  },
});

export default ForgotPasswordScreen;
