import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTeacher } from "../../UserContext"; // Import the teacher context

import AttendanceScreen from "@/app/teacherside/content/attendance/attendance";
import CalendarScreen from "@/app/teacherside/content/calander/calander";
import ChatScreen from "@/app/teacherside/content/chat/chat.person";
import GradeScreen from "@/app/teacherside/content/grade/grade";
import MaterialScreen from "@/app/teacherside/content/material/material";
import DailyScreen from "@/app/teacherside/content/task/daily";

const navItems = [
  { id: 1, label: "Chat Box", count: "" },
  { id: 2, label: "Material", count: "" },
  { id: 3, label: "Daily Task", count: "" },
  { id: 4, label: "Grade", count: "" },
  { id: 5, label: "Attendance", count: "" },
  { id: 6, label: "Calendar", count: "" },
];

export default function Nav() {
  const navigation = useNavigation();
  const { teacher } = useTeacher(); // Get teacher data from context
  const [activeScreen, setActiveScreen] = useState(null);
  const flatListRef = useRef(null);

  const handleCardPress = (label, index) => {
    switch (label) {
      case "Chat Box":
        setActiveScreen("Chat");
        break;
      case "Material":
        setActiveScreen("Material");
        break;
      case "Daily Task":
        setActiveScreen("Daily");
        break;
      case "Grade":
        setActiveScreen("Grade");
        break;
      case "Attendance":
        setActiveScreen("Attendance");
        break;
      case "Calendar":
        setActiveScreen("Calendar");
        break;
      default:
        setActiveScreen(null);
    }

    if (flatListRef.current && index !== undefined) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  return (
    <View style={styles.container}>
      {/* Outer Container */}
      <View style={styles.outerContainer}>
        {/* Top Navigation Bar */}
        <View style={styles.topContainer}>
          <View style={styles.textContainer}>
            <Text style={styles.greeting}>
              Hi {teacher?.name?.split(" ")[0] || "Teacher"},{" "}
            </Text>
            <Text style={styles.welcomeText}>Welcome to Talk 2 School</Text>
          </View>
          <Pressable onPress={() => navigation?.navigate("Setting")}>
            <MaterialCommunityIcons
              name="cog"
              size={24}
              color="white"
              style={styles.hamburgerMenu}
            />
          </Pressable>
        </View>

        {/* Navigation Cards */}
        <FlatList
          ref={flatListRef}
          data={navItems}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <NavItem
              {...item}
              onPress={() => handleCardPress(item.label, index)}
            />
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsContainer}
          getItemLayout={(data, index) => ({
            length: 200 + 23,
            offset: (200 + 23) * index,
            index,
          })}
        />
      </View>

      {/* Conditional Rendering of Screens */}
      {activeScreen === "Chat" && <ChatScreen navigation={navigation} />}
      {activeScreen === "Material" && (
        <MaterialScreen navigation={navigation} />
      )}
      {activeScreen === "Daily" && <DailyScreen navigation={navigation} />}
      {activeScreen === "Grade" && <GradeScreen navigation={navigation} />}
      {activeScreen === "Attendance" && (
        <AttendanceScreen navigation={navigation} />
      )}
      {activeScreen === "Calendar" && (
        <CalendarScreen navigation={navigation} />
      )}
    </View>
  );
}

const NavItem = ({ label, count, onPress }) => {
  let colors = ["#DEFD88", "#08774C"];
  if (label === "Material") {
    colors = ["#88A9FD", "#082777"];
  } else if (label === "Daily Task") {
    colors = ["#88E7FD", "#086478"];
  } else if (label === "Grade") {
    colors = ["#FD88B3", "#780831"];
  } else if (label === "Attendance") {
    colors = ["#9F88FD", "#4A0877"];
  } else if (label === "Calendar") {
    colors = ["#FDA388", "#782308"];
  }

  return (
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={colors}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.navItem}
      >
        {label === "Chat Box" ? (
          <MaterialCommunityIcons
            name="message-text-outline"
            size={30}
            color="white"
            style={styles.icon}
          />
        ) : label === "Material" ? (
          <MaterialCommunityIcons
            name="file-document-outline"
            size={30}
            color="white"
            style={styles.icon}
          />
        ) : label === "Daily Task" ? (
          <MaterialCommunityIcons
            name="clipboard-text-outline"
            size={30}
            color="white"
            style={styles.icon}
          />
        ) : label === "Grade" ? (
          <MaterialCommunityIcons
            name="chart-bar"
            size={30}
            color="white"
            style={styles.icon}
          />
        ) : label === "Attendance" ? (
          <MaterialCommunityIcons
            name="clipboard-check-outline"
            size={30}
            color="white"
            style={styles.icon}
          />
        ) : label === "Calendar" ? (
          <MaterialCommunityIcons
            name="calendar-month-outline"
            size={30}
            color="white"
            style={styles.icon}
          />
        ) : null}
        <View>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.count}>{count}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    marginTop: 10,
  },
  outerContainer: {
    backgroundColor: "#24786D",
    paddingTop: 30,
    paddingBottom: 20,
  },
  topContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    paddingHorizontal: 30,
  },
  textContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 5,
  },
  greeting: {
    color: "#FFF",
    fontFamily: "Roboto",
    fontSize: 19.5,
    fontWeight: "500",
    letterSpacing: 0.585,
    marginLeft: -88,
    marginTop: 5,
  },
  welcomeText: {
    color: "#FFF",
    fontFamily: "Proza Libre",
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 0.406,
    marginTop: 4,
  },
  notificationIcon: {
    position: "absolute",
    left: 1,
    top: "50%",
    transform: [{ translateY: -12 }],
  },
  hamburgerMenu: {
    position: "absolute",
    right: 1,
    top: "50%",
    transform: [{ translateY: -12 }],
  },
  cardsContainer: {
    flexDirection: "row",
    gap: 23,
    paddingHorizontal: 16,
    marginTop: 20,
  },
  navItem: {
    width: 200,
    paddingTop: 80,
    paddingBottom: 30,
    paddingHorizontal: 30,
    flexDirection: "column",
    alignItems: "flex-start",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 7.6,
    elevation: 4,
  },
  icon: {
    width: 30,
    height: 30,
    marginBottom: 20,
    position: "absolute",
    right: 20,
    top: 15,
  },
  label: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  count: {
    fontSize: 18,
    color: "#ccc",
  },
});
