import { useNavigation } from "expo-router";
import React from "react";
import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
const OnboardingScreen = () => {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <StatusBar barStyle="light-content" backgroundColor="#00645F" />

      {/* Header Text */}
      <View style={styles.headerContainer}>
        <Image
          source={require("../../assets/images/Logo -uihut.png")}
          style={styles.smallLogo}
        />
        <Text style={styles.header}>Talk2School</Text>
      </View>

      {/* Main Title */}
      <Text style={styles.mainTitle}>Connect Family & School easily</Text>

      {/* Subtitle */}
      <Text style={styles.subtitle}>
        Our app is the perfect way to stay connected with family.
      </Text>

      {/* Buttons */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("ParentSignUp")}
      >
        <Text style={styles.buttonText}>Sign up as Parent</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("TeacherSignUp")}
      >
        <Text style={styles.buttonText}>Sign up as Teacher</Text>
      </TouchableOpacity>

      {/* Login Link */}
      <TouchableOpacity onPress={() => navigation.navigate("ParentLogin")}>
        <Text style={styles.loginLink}>Existing account? Log in as parent</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("TeacherLogin")}>
        <Text style={styles.loginLink}>
          Existing account? Log in as Teacher
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#00645F",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    marginLeft: -15,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginTop: -30,
  },
  header: {
    fontSize: 18,
    color: "#fff",
    marginLeft: 10,
  },
  mainTitle: {
    fontSize: 70,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "left",
    marginBottom: 30,
    marginLeft: 30,
  },
  subtitle: {
    fontSize: 16,
    color: "#fff",
    textAlign: "left",
    marginBottom: 30,
    width: "80%",
  },
  button: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 50,
    marginVertical: 10,
    width: "80%",
    alignItems: "center",
  },
  buttonText: {
    color: "#00645F",
    fontSize: 16,
    fontWeight: "bold",
  },
  loginLink: {
    color: "#fff",
    fontSize: 14,
    marginTop: 20,
    textDecorationLine: "underline",
  },
  smallLogo: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
});

export default OnboardingScreen;
