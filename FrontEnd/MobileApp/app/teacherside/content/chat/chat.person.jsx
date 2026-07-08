import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTeacher } from "../../../UserContext";
import API_BASE from "../../../../config";

export default function ChatPerson() {
  const navigation = useNavigation();
  const { teacher } = useTeacher();
  // console.log("Teacher context:", teacher);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    console.log("Teacher object:", teacher);
    if (teacher?.schoolId && teacher?.classId && teacher?.sectionId) {
      fetch(
        `${API_BASE}/api/schools/${teacher.schoolId}/classes/${teacher.classId}/sections/${teacher.sectionId}/students`
      )
        .then((res) => res.json())
        .then((data) => {
          // console.log("Fetched students:", data);
          setStudents(data.students || []);
        })
        .catch(() => setStudents([]));
    }
  }, [teacher]);

  const handleStudentPress = (student) => {
    navigation.navigate("Chat", { student }); // Pass the whole student object
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.classText}>
          Class: {teacher?.className || "Unknown"}
          {teacher?.sectionName ? ` (${teacher.sectionName})` : ""}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        {students.length === 0 ? (
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            No students found for this class and section.
          </Text>
        ) : (
          students.map((student, index) => (
            <Pressable
              key={student.id || index}
              style={styles.studentItem}
              onPress={() => handleStudentPress(student)}
            >
              <Text style={styles.studentName}>{student.name}</Text>
              <Text style={styles.studentStatus}>
                {student.status || "Tap to chat"}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#F0F4F8",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    marginTop: -25,
  },
  classText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2D796D",
  },
  content: {
    flex: 1,
  },
  studentItem: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  studentName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  studentStatus: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
});
