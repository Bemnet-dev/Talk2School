import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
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

const ResetPasswordScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const email = route.params?.email || "";

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpError, setOtpError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validatePassword = (password) => {
    if (password.length < 8) {
      return "Password must be at least 8 characters";
    }
    return "";
  };

  const handleResetPassword = async () => {
    // Clear previous errors
    setOtpError("");
    setNewPasswordError("");
    setConfirmPasswordError("");

    let valid = true;

    if (!otp) {
      setOtpError("OTP code is required.");
      valid = false;
    } else if (otp.length !== 6) {
      setOtpError("OTP must be 6 digits");
      valid = false;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setNewPasswordError(passwordError);
      valid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your password.");
      valid = false;
    } else if (newPassword !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      valid = false;
    }

    if (!valid) return;

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${API_BASE}/api/auth/teacher/verify-reset`,
        {
          email,
          otp,
          newPassword,
          confirmPassword,
        }
      );

      Alert.alert(
        "Password Reset",
        "Your password has been reset successfully!",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("TeacherLogin"),
          },
        ]
      );
    } catch (error) {
      const errMsg =
        error.response?.data?.error ||
        "Failed to reset password. Please try again.";

      if (errMsg.toLowerCase().includes("otp")) {
        setOtpError(errMsg);
      } else if (errMsg.toLowerCase().includes("password")) {
        setNewPasswordError(errMsg);
      } else {
        setOtpError(errMsg);
      }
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

      <View style={styles.headerContainer}>
        <Text style={styles.title}>Reset Password</Text>
      </View>

      <Text style={styles.subtitle}>
        Enter the 6-digit code sent to {email} and set a new password.
      </Text>

      <Text style={styles.inputLabel}>OTP Code</Text>
      <TextInput
        style={[styles.input, otpError ? styles.inputError : null]}
        placeholder="Enter 6-digit OTP"
        placeholderTextColor="#888"
        value={otp}
        onChangeText={(text) => {
          setOtp(text.replace(/[^0-9]/g, "")); // Only allow numbers
          if (text) setOtpError("");
        }}
        keyboardType="numeric"
        maxLength={6}
      />
      {otpError ? <Text style={styles.errorText}>{otpError}</Text> : null}

      <Text style={styles.inputLabel}>New Password</Text>
      <TextInput
        style={[styles.input, newPasswordError ? styles.inputError : null]}
        placeholder="New Password (min 8 characters)"
        placeholderTextColor="#888"
        secureTextEntry
        value={newPassword}
        onChangeText={(text) => {
          setNewPassword(text);
          if (text) setNewPasswordError("");
        }}
      />
      {newPasswordError ? (
        <Text style={styles.errorText}>{newPasswordError}</Text>
      ) : null}

      <Text style={styles.inputLabel}>Confirm Password</Text>
      <TextInput
        style={[styles.input, confirmPasswordError ? styles.inputError : null]}
        placeholder="Confirm Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          if (text) setConfirmPasswordError("");
        }}
      />
      {confirmPasswordError ? (
        <Text style={styles.errorText}>{confirmPasswordError}</Text>
      ) : null}

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleResetPassword}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}>Reset Password</Text>
        )}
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
    fontSize: 24,
    fontWeight: "bold",
    color: "#00645F",
    textAlign: "center",
    flex: 1,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginBottom: 30,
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
    borderRadius: 8,
  },
  inputError: {
    borderColor: "red",
  },
  saveButton: {
    backgroundColor: "#00645F",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    marginVertical: 20,
  },
  saveButtonText: {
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

export default ResetPasswordScreen;
