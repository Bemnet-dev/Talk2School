import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ActivityIndicator,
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
  const [canResend, setCanResend] = useState(true);
  const [resendTimeout, setResendTimeout] = useState(0);

  const validateEmail = (email) => {
    return /^\S+@\S+\.\S+$/.test(email);
  };

  const handleSendCode = async () => {
    if (!email) {
      setEmailError("Email is required.");
      return;
    }

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    try {
      setIsLoading(true);
      setEmailError("");
      await axios.post(`${API_BASE}/api/auth/teacher/request-reset`, { email });

      // Start resend timeout
      setCanResend(false);
      let timeout = 60;
      setResendTimeout(timeout);

      const timer = setInterval(() => {
        timeout--;
        setResendTimeout(timeout);
        if (timeout <= 0) {
          clearInterval(timer);
          setCanResend(true);
        }
      }, 1000);

      navigation.navigate("TeacherResetPassword", { email });
    } catch (error) {
      const message =
        error.response?.data?.error ||
        "Failed to send code. Please try again later.";
      setEmailError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    await handleSendCode();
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
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Forgot Password</Text>
      </View>
      <Text style={styles.subtitle}>
        Enter your email to receive a reset code
      </Text>

      <Text style={styles.inputLabel}>Email</Text>
      <TextInput
        style={[styles.input, emailError ? styles.inputError : null]}
        placeholder="abc@gmail.com"
        placeholderTextColor="#888"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (text) setEmailError("");
        }}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

      <TouchableOpacity
        style={styles.sendCodeButton}
        onPress={handleSendCode}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.sendCodeButtonText}>Send Code</Text>
        )}
      </TouchableOpacity>

      {resendTimeout > 0 ? (
        <Text style={styles.resendText}>Resend code in {resendTimeout}s</Text>
      ) : (
        <TouchableOpacity onPress={handleResend}>
          <Text style={styles.resendLink}>Didn't receive code? Resend</Text>
        </TouchableOpacity>
      )}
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
    borderRadius: 8,
  },
  inputError: {
    borderColor: "red",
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
  resendText: {
    color: "#888",
    textAlign: "center",
    marginTop: 10,
  },
  resendLink: {
    color: "#00645F",
    textAlign: "center",
    marginTop: 10,
    fontWeight: "bold",
  },
});

export default ForgotPasswordScreen;
