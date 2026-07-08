// GradeScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
} from "react-native";
import { useTeacher } from "../../../UserContext";
import API_BASE from "../../../../config";

export default function GradeScreen() {
  const { teacher } = useTeacher();

  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({
    1: [],
    2: [],
  });
  const [semester, setSemester] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const loadStudentsAndGrades = async () => {
      if (teacher?.schoolId && teacher?.classId && teacher?.sectionId) {
        try {
          const res = await fetch(
            `${API_BASE}/api/schools/${teacher.schoolId}/classes/${teacher.classId}/sections/${teacher.sectionId}/students`
          );
          const data = await res.json();
          const studentList = data.students || [];
          setStudents(studentList);

          const updatedGrades = await Promise.all(
            studentList.map(async (student) => {
              try {
                const gradeRes = await fetch(
                  `${API_BASE}/api/grades/semester?student_id=${student.id}&semester=${semester}`
                );
                const gradeData = await gradeRes.json();

                if (Array.isArray(gradeData) && gradeData.length > 0) {
                  const grade = gradeData[0];
                  const subjects = grade.subjects || {};

                  // Log to verify seenByParent status (normalized)
                  console.log(
                    "Grade data for student:",
                    student.id,
                    "seenByParent:",
                    grade.seenbyparent
                  );

                  return {
                    math: subjects.math?.toString() || "",
                    english: subjects.english?.toString() || "",
                    science: subjects.science?.toString() || "",
                    seenByParent: grade.seenbyparent || false,
                    seenAt: grade.seenat || null,
                  };
                } else {
                  return {
                    math: "",
                    english: "",
                    science: "",
                    seenByParent: false,
                    seenAt: null,
                  };
                }
              } catch (err) {
                console.error(
                  "Error fetching grade for student",
                  student.id,
                  err
                );
                return {
                  math: "",
                  english: "",
                  science: "",
                  seenByParent: false,
                  seenAt: null,
                };
              }
            })
          );

          setGrades((prev) => ({
            ...prev,
            [semester]: updatedGrades,
          }));

          setLoading(false);
        } catch (err) {
          console.error("Error loading students or grades:", err);
          setStudents([]);
          setLoading(false);
        }
      }
    };

    loadStudentsAndGrades();
  }, [teacher, semester]);

  useEffect(() => {
    if (!grades[semester] || grades[semester].length !== students.length) {
      setGrades((prev) => ({
        ...prev,
        [semester]: students.map(() => ({
          math: "",
          english: "",
          science: "",
          seenByParent: false,
          seenAt: null,
        })),
      }));
    }
  }, [semester, students]);

  useEffect(() => {
    if (
      grades[semester]?.some(
        (g) =>
          (g.math && g.math !== "") ||
          (g.english && g.english !== "") ||
          (g.science && g.science !== "")
      )
    ) {
      setEditMode(false);
    } else {
      setEditMode(true);
    }
  }, [semester, students]);

  const handleGradeChange = (index, field, value) => {
    let sanitized = value.replace(/[^0-9.]/g, "");
    setGrades((prev) => {
      const updated = { ...prev };
      const semesterGrades = [...(updated[semester] || [])];
      semesterGrades[index] = { ...semesterGrades[index], [field]: sanitized };
      updated[semester] = semesterGrades;
      return updated;
    });
  };

  const isInvalid = (val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 100;
  };

  const getTotal = (g) => {
    const n1 = parseFloat(g.math) || 0;
    const n2 = parseFloat(g.english) || 0;
    const n3 = parseFloat(g.science) || 0;
    return n1 + n2 + n3;
  };

  const getAverage = (g) => {
    if (isInvalid(g.math) || isInvalid(g.english) || isInvalid(g.science))
      return "0";
    const n1 = parseFloat(g.math) || 0;
    const n2 = parseFloat(g.english) || 0;
    const n3 = parseFloat(g.science) || 0;
    const count = [g.math, g.english, g.science].filter(
      (v) => v !== "" && !isNaN(parseFloat(v))
    ).length;
    if (count === 0) return "0";
    return ((n1 + n2 + n3) / count).toFixed(2);
  };

  const hasGradesInSemester = grades[semester]?.some(
    (g) =>
      (g.math && g.math !== "") ||
      (g.english && g.english !== "") ||
      (g.science && g.science !== "")
  );

  const handleSubmitGrades = async () => {
    if (
      !teacher?.schoolId ||
      !teacher?.classId ||
      !teacher?.sectionId ||
      !teacher?.email
    ) {
      alert("Missing teacher or school information.");
      return;
    }

    const payload = (grades[semester] || []).map((g, idx) => ({
      schoolId: teacher.schoolId,
      classId: teacher.classId,
      sectionId: teacher.sectionId,
      studentId: students[idx]?.id,
      teacherEmail: teacher.email,
      grades: {
        math: g.math,
        english: g.english,
        science: g.science,
        total: getTotal(g),
        average: getAverage(g),
      },
      semester,
    }));

    try {
      const response = await fetch(`${API_BASE}/api/grades`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Grades submitted successfully!");
      } else {
        alert("Failed to submit grades.");
      }
    } catch (error) {
      console.error("Error submitting grades:", error);
      alert("An error occurred while submitting grades.");
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={{ marginTop: 20 }}>Loading grades...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.semesterButtonContainer}>
        <TouchableOpacity
          style={[
            styles.semesterButton,
            semester === 1 && styles.activeSemesterButton,
          ]}
          onPress={() => setSemester(1)}
        >
          <Text
            style={[
              styles.semesterButtonText,
              semester === 1 && styles.activeSemesterButtonText,
            ]}
          >
            Semester 1
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.semesterButton,
            semester === 2 && styles.activeSemesterButton,
          ]}
          onPress={() => setSemester(2)}
        >
          <Text
            style={[
              styles.semesterButtonText,
              semester === 2 && styles.activeSemesterButtonText,
            ]}
          >
            Semester 2
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        style={{ width: "100%" }}
        contentContainerStyle={{ minWidth: 600, flexGrow: 1 }}
        showsHorizontalScrollIndicator={false}
      >
        <ScrollView
          style={{ flex: 1, maxHeight: 500 }}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={styles.tableHeader}>
            <Text style={styles.headerCellFixed}>Student Name</Text>
            <Text style={styles.headerCell}>Math</Text>
            <Text style={styles.headerCell}>English</Text>
            <Text style={styles.headerCell}>Science</Text>
            <Text style={styles.headerCell}>Average</Text>
            <Text style={styles.headerCell}>Status</Text>
          </View>
          {students.map((student, idx) => (
            <View key={student.id || idx} style={styles.tableRow}>
              <Text style={styles.studentNameFixed}>{student.name}</Text>
              <TextInput
                style={[
                  styles.cellInput,
                  isInvalid(grades[semester]?.[idx]?.math) && {
                    borderColor: "#E11D48",
                    borderWidth: 2,
                  },
                ]}
                placeholder="0"
                value={grades[semester]?.[idx]?.math || ""}
                onChangeText={(text) => handleGradeChange(idx, "math", text)}
                keyboardType="numeric"
                editable={editMode}
              />
              <TextInput
                style={[
                  styles.cellInput,
                  isInvalid(grades[semester]?.[idx]?.english) && {
                    borderColor: "#E11D48",
                    borderWidth: 2,
                  },
                ]}
                placeholder="0"
                value={grades[semester]?.[idx]?.english || ""}
                onChangeText={(text) => handleGradeChange(idx, "english", text)}
                keyboardType="numeric"
                editable={editMode}
              />
              <TextInput
                style={[
                  styles.cellInput,
                  isInvalid(grades[semester]?.[idx]?.science) && {
                    borderColor: "#E11D48",
                    borderWidth: 2,
                  },
                ]}
                placeholder="0"
                value={grades[semester]?.[idx]?.science || ""}
                onChangeText={(text) => handleGradeChange(idx, "science", text)}
                keyboardType="numeric"
                editable={editMode}
              />
              <Text style={styles.totalCell}>
                {getAverage(grades[semester]?.[idx] || {})}
              </Text>
              <Text
                style={[
                  styles.totalCell,
                  {
                    color: grades[semester]?.[idx]?.seenByParent
                      ? "green"
                      : "red",
                    fontWeight: "bold",
                  },
                ]}
              >
                {grades[semester]?.[idx]?.seenByParent ? "Seen" : "Not Seen"}
              </Text>
            </View>
          ))}

          <TouchableOpacity
            onPress={() => {
              if (!hasGradesInSemester || editMode) {
                handleSubmitGrades();
                setEditMode(false);
              } else {
                setEditMode(true);
              }
            }}
            style={styles.viewGradeButton}
          >
            <Text style={styles.viewGradeButtonText}>
              {!hasGradesInSemester
                ? "Submit Grades"
                : !editMode
                ? "Edit Grades"
                : "Save Changes"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    padding: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  semesterButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
    marginTop: 10,
    width: "100%",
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
  viewGradeButton: {
    backgroundColor: "#24786D",
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 8,
    minWidth: 120,
    marginTop: 10,
    marginBottom: 20,
    alignItems: "center",
    alignSelf: "center", // center the button and prevent stretching
    width: undefined, // ensure no width is inherited
    maxWidth: 200, // optional: prevent it from growing too large
  },
  viewGradeButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#24786D",
    paddingBottom: 5,
    marginBottom: 5,
    marginTop: 8,
  },
  headerCell: {
    flex: 1,
    fontWeight: "bold",
    color: "#24786D",
    fontSize: 16,
    textAlign: "center",
    minWidth: 70,
    maxWidth: 90,
  },
  headerCellFixed: {
    width: 130,
    fontWeight: "bold",
    color: "#24786D",
    fontSize: 16,
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  studentNameFixed: {
    width: 120,
    fontSize: 15,
    color: "#222",
    textAlign: "center",
    paddingHorizontal: 2,
  },
  cellInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 5,
    padding: 8,
    marginHorizontal: 5,
    backgroundColor: "#F9FAFB",
    fontSize: 15,
    minWidth: 70,
    maxWidth: 90,
    textAlign: "center",
  },
  totalCell: {
    flex: 1,
    fontSize: 15,
    color: "#222",
    textAlign: "center",
    paddingHorizontal: 2,
    minWidth: 60,
    maxWidth: 70,
  },
});
