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
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

import API_BASE from "../../../config";

const ParentSignUpScreen = () => {
  const navigation = useNavigation();

  const [step, setStep] = useState(1);

  const [schoolkey, setSchoolkey] = useState("");
  const [schoolkeyError, setSchoolkeyError] = useState("");

  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [accessCodeError, setAccessCodeError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [classError, setClassError] = useState("");
  const [sectionError, setSectionError] = useState("");
  const [loading, setLoading] = useState(false);
  const [schoolId, setSchoolId] = useState("");

  const handleNext = async () => {
    if (!schoolkey) {
      setSchoolkeyError("School key is required.");
      return;
    }
    setSchoolkeyError("");
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/api/auth/schools/classes/${schoolkey}`
      );
      const data = await response.json();
      if (!response.ok || !data.classes || data.classes.length === 0) {
        setSchoolkeyError("Invalid school key or no classes found.");
        setLoading(false);
        return;
      }
      setClassOptions(data.classes);
      setSelectedClass("");
      setSectionOptions([]);
      setSelectedSection("");
      if (data.schoolId) {
        setSchoolId(data.schoolId);
      } else if (data.classes.length > 0 && data.classes[0].schoolId) {
        setSchoolId(data.classes[0].schoolId);
      }
      setStep(2);
    } catch (err) {
      setSchoolkeyError("Failed to fetch classes.");
    }
    setLoading(false);
  };

  const handleClassChange = (classId) => {
    setSelectedClass(classId);
    const found = classOptions.find((cls) => cls.id === classId);
    setSectionOptions(found ? found.sections : []);
    setSelectedSection("");
  };

  const handleSignUp = async () => {
    let valid = true;
    if (!selectedClass) {
      setClassError("Class is required.");
      valid = false;
    } else {
      setClassError("");
    }
    if (!selectedSection) {
      setSectionError("Section is required.");
      valid = false;
    } else {
      setSectionError("");
    }
    if (!accessCode) {
      setAccessCodeError("Access code is required.");
      valid = false;
    } else {
      setAccessCodeError("");
    }
    if (!email) {
      setEmailError("Email is required.");
      valid = false;
    } else {
      setEmailError("");
    }
    if (!password) {
      setPasswordError("Password is required.");
      valid = false;
    } else {
      setPasswordError("");
    }
    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your password.");
      valid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError("Passwords do not match.");
      valid = false;
    } else {
      setConfirmPasswordError("");
    }
    if (!valid) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/parent/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          accessCode,
          password,
          schoolKey: schoolId,
          classId: selectedClass,
          sectionId: selectedSection,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data?.error === "Invalid email or access code") {
          setAccessCodeError("Invalid access code or email.");
        } else {
          Alert.alert("Signup Error", data?.error || "Signup failed.");
        }
        setLoading(false);
        return;
      }
      Alert.alert("Success", "Signup successful. You can now log in.");
      navigation.navigate("ParentLogin");
    } catch (error) {
      Alert.alert("Network Error", "Failed to connect to server.");
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.headerContainer}>
          <Ionicons
            name="arrow-back"
            size={24}
            color="#00645F"
            style={styles.backIcon}
            onPress={() => (step === 1 ? navigation.goBack() : setStep(1))}
          />
          <Text style={styles.title}>Sign up as Parent</Text>
        </View>
        <Text style={styles.subtitle}>
          Get chatting with family today by signing up for our app!
        </Text>
        {step === 1 ? (
          <>
            <Text style={styles.inputLabel}>School Key</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your School Key"
              placeholderTextColor="#888"
              value={schoolkey}
              onChangeText={setSchoolkey}
            />
            {schoolkeyError ? (
              <Text style={styles.errorText}>{schoolkeyError}</Text>
            ) : null}
            <TouchableOpacity
              style={styles.logInButton}
              onPress={handleNext}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.logInButtonText}>Next</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.inputLabel}>Class</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedClass}
                onValueChange={handleClassChange}
                style={styles.picker}
              >
                <Picker.Item label="Select Class" value="" />
                {classOptions.map((cls) => (
                  <Picker.Item key={cls.id} label={cls.name} value={cls.id} />
                ))}
              </Picker>
            </View>
            {classError ? (
              <Text style={styles.errorText}>{classError}</Text>
            ) : null}

            <Text style={styles.inputLabel}>Section</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedSection}
                onValueChange={setSelectedSection}
                style={styles.picker}
                enabled={sectionOptions.length > 0}
              >
                <Picker.Item label="Select Section" value="" />
                {sectionOptions.map((sec) => (
                  <Picker.Item key={sec.id} label={sec.name} value={sec.id} />
                ))}
              </Picker>
            </View>
            {sectionError ? (
              <Text style={styles.errorText}>{sectionError}</Text>
            ) : null}

            <Text style={styles.inputLabel}>Access Code</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Access Code"
              placeholderTextColor="#888"
              value={accessCode}
              onChangeText={setAccessCode}
            />
            {accessCodeError ? (
              <Text style={styles.errorText}>{accessCodeError}</Text>
            ) : null}

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Email or Phone"
              placeholderTextColor="#888"
              value={email}
              onChangeText={setEmail}
            />
            {emailError ? (
              <Text style={styles.errorText}>{emailError}</Text>
            ) : null}

            <Text style={styles.inputLabel}>New Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Password"
              placeholderTextColor="#888"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            {passwordError ? (
              <Text style={styles.errorText}>{passwordError}</Text>
            ) : null}

            <Text style={styles.inputLabel}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor="#888"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            {confirmPasswordError ? (
              <Text style={styles.errorText}>{confirmPasswordError}</Text>
            ) : null}

            <TouchableOpacity
              style={styles.logInButton}
              onPress={handleSignUp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.logInButtonText}>Sign Up</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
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
    color: "#000",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 4,
    marginBottom: 15,
    backgroundColor: "#f9f9f9",
  },
  picker: {
    height: 48,
    width: "100%",
    color: "#000", // FIXED: ensure text is visible in APK
  },
  logInButton: {
    backgroundColor: "#00645F",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    marginVertical: 20,
  },
  logInButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    marginBottom: 5,
    marginTop: -10,
  },
});

export default ParentSignUpScreen;
