import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useUser } from "../../UserContext";
import API_BASE from "../../../config";

export default function GradeScreen() {
  const { user } = useUser();
  const [semester, setSemester] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seenMarkedSemesters, setSeenMarkedSemesters] = useState({});

  const markGradesSeenForAllSemesters = async (studentId) => {
    try {
      // Mark semester 1 as seen
      await fetch(`${API_BASE}/api/grades/seen`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ student_id: studentId, semester: 1 }),
      });
      // Mark semester 2 as seen
      await fetch(`${API_BASE}/api/grades/seen`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ student_id: studentId, semester: 2 }),
      });

      setSeenMarkedSemesters({ 1: true, 2: true });
    } catch (err) {
      console.warn("Failed to mark grades as seen", err);
    }
  };

  const fetchGrades = async () => {
    if (
      !user?.schoolId ||
      !user?.classId ||
      !user?.sectionId ||
      !user?.studentId
    ) {
      console.warn("Missing user identifiers");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const studentsRes = await fetch(
        `${API_BASE}/api/schools/${user.schoolId}/classes/${user.classId}/sections/${user.sectionId}/students`
      );
      const studentsData = await studentsRes.json();
      const students = studentsData?.students || [];

      const currentStudent = students.find((s) => s.id === user.studentId);
      if (!currentStudent) {
        console.warn("Student not found in section");
        setSubjects([]);
        setLoading(false);
        return;
      }

      const gradesRes = await fetch(
        `${API_BASE}/api/grades/semester?student_id=${user.studentId}&semester=${semester}`
      );
      const gradesData = await gradesRes.json();

      if (Array.isArray(gradesData) && gradesData.length > 0) {
        const subjectsObject = gradesData[0].subjects || {};
        const formatted = Object.entries(subjectsObject)
          .filter(([key]) => key !== "total" && key !== "average")
          .map(([subject, score], index) => ({
            id: index.toString(),
            subject,
            score,
          }));
        setSubjects(formatted);

        // Mark grades as seen for both semesters once per session
        if (!seenMarkedSemesters[1] || !seenMarkedSemesters[2]) {
          await markGradesSeenForAllSemesters(user.studentId);
        }
      } else {
        setSubjects([]);
      }
    } catch (error) {
      console.error("Error fetching grades:", error);
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrades();
  }, [semester]);

  const total = subjects.reduce(
    (sum, s) => sum + (parseFloat(s.score) || 0),
    0
  );
  const average = subjects.length ? (total / subjects.length).toFixed(2) : "0";

  const renderSubjectRow = ({ item }) => (
    <View style={styles.subjectRow}>
      <Text style={styles.subjectName}>{item.subject}</Text>
      <Text style={styles.subjectScore}>{item.score}/100</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Semester Toggle */}
      <View style={styles.semesterButtonContainer}>
        {[1, 2].map((s) => (
          <TouchableOpacity
            key={s}
            style={[
              styles.semesterButton,
              semester === s && styles.activeSemesterButton,
            ]}
            onPress={() => {
              setSemester(s);
            }}
          >
            <Text
              style={[
                styles.semesterButtonText,
                semester === s && styles.activeSemesterButtonText,
              ]}
            >
              Semester {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <Text style={{ textAlign: "center" }}>Loading...</Text>
      ) : subjects.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 10 }}>
          No grades available for Semester {semester}
        </Text>
      ) : (
        <>
          <FlatList
            data={subjects}
            keyExtractor={(item) => item.id}
            renderItem={renderSubjectRow}
            contentContainerStyle={styles.listContainer}
          />
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total:</Text>
              <Text style={styles.summaryValue}>{total}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Average:</Text>
              <Text style={styles.summaryValue}>{average}</Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    padding: 20,
  },
  semesterButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  semesterButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "#E0E0E0",
  },
  activeSemesterButton: {
    backgroundColor: "#24786D",
  },
  semesterButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  activeSemesterButtonText: {
    color: "#FFF",
  },
  listContainer: {
    flexGrow: 1,
    gap: 10,
  },
  subjectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: "#FFF",
    borderRadius: 8,
    elevation: 2,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  subjectScore: {
    fontSize: 16,
    fontWeight: "600",
    color: "#24786D",
  },
  summaryContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#FFF",
    borderRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#24786D",
  },
});
