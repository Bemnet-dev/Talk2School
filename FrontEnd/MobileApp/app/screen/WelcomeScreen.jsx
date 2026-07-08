import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
} from "react-native";
import { useNavigation } from "expo-router";

const WelcomeScreen = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* Background Sections */}
      <View style={styles.backgroundContainer}>
        <View style={styles.leftBackground} />
        <View style={styles.rightBackground} />
      </View>

      {/* Logo */}
      <Image
        source={require("../../assets/images/Logo -uihut.png")}
        style={styles.logo}
      />

      {/* Content */}
      <View style={styles.contentContainer}>
        <Text style={styles.title}>
          <Text style={styles.talk}>Talk</Text>
          <Text style={styles.number}>2</Text>
          <Text style={styles.school}>School</Text>
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("Onboarding")}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>

      {/* Status Bar */}
      <StatusBar barStyle="light-content" backgroundColor="#00645F" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
  },
  leftBackground: {
    flex: 1,
    backgroundColor: "#fff",
  },
  rightBackground: {
    flex: 1,
    backgroundColor: "#00645F",
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -100,
  },
  title: {
    fontSize: 48,
    fontWeight: "bold",
    marginBottom: 20,
  },
  talk: {
    color: "#000",
  },
  number: {
    fontSize: 72,
    fontWeight: "bold",
    color: "#000",
  },
  school: {
    color: "#fff",
  },
  button: {
    backgroundColor: "#00645F",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 120,
    borderWidth: 1,
    borderColor: "#fff",
    marginTop: -15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  logo: {
    width: 300, // Reduced width
    height: 300, // Reduced height
    resizeMode: "contain",
    alignSelf: "center",
    marginTop: 120,
  },
});

export default WelcomeScreen;
