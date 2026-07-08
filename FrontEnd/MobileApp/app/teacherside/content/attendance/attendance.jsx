import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { Calendar } from "react-native-calendars";
import Modal from "react-native-modal";
import { Button } from "react-native-paper";
import { useTeacher } from "../../../UserContext";
import API_BASE from "../../../../config";

const statusColors = {
  present: "#E6F4EA",
  absent: "#FDEAEA",
  permission: "#FFF8E1",
  unmarked: "#E3F2FD",
};
const statusTextColors = {
  present: "#388E3C",
  absent: "#D32F2F",
  permission: "#FBC02D",
  unmarked: "#1976D2",
};

const Attendance = () => {
  const { teacher } = useTeacher();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [search, setSearch] = useState("");
  const [attendanceSaved, setAttendanceSaved] = useState(false);
  const [readOnlyMode, setReadOnlyMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const isoDate = selectedDate.toISOString().split("T")[0];

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };
  const isPastDate = !isToday(selectedDate);

  // Always fetch students on teacher/class change
  useEffect(() => {
    if (!teacher?.schoolId || !teacher.classId || !teacher.sectionId) {
      setStudents([]);
      setLoadingStudents(false);
      return;
    }
    setLoadingStudents(true);
    fetch(
      `${API_BASE}/api/schools/${teacher.schoolId}/classes/${teacher.classId}/sections/${teacher.sectionId}/students`
    )
      .then((res) => res.json())
      .then((data) => {
        const studentList = (data.students || []).map((s) => ({
          id: s.id,
          name: s.name,
          status: "unmarked",
        }));
        setStudents(studentList);
        setLoadingStudents(false);
      })
      .catch((err) => {
        console.error(err);
        setStudents([]);
        setLoadingStudents(false);
      });
  }, [teacher]);

  // Fetch attendance for the selected date
  useEffect(() => {
    if (
      !teacher?.classId ||
      students.length === 0 // Only fetch attendance if students are loaded
    )
      return;

    setLoadingAttendance(true);
    fetch(
      `${API_BASE}/api/attendance?schoolId=${teacher.schoolId}&classId=${teacher.classId}&sectionId=${teacher.sectionId}&date=${isoDate}`
    )
      .then((res) => res.json())
      .then((data) => {
        const records = Array.isArray(data.data) ? data.data : [];
        setAttendanceSaved(records.length > 0);

        if (isPastDate) {
          setReadOnlyMode(true);
        } else {
          setReadOnlyMode(records.length > 0);
        }

        setStudents((prev) =>
          prev.map((student) => {
            const rec = records.find((r) => r.student_id === student.id);
            return {
              ...student,
              status: rec ? rec.status : "unmarked",
            };
          })
        );
        setLoadingAttendance(false);
        setIsEditing(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingAttendance(false);
      });
  }, [isoDate, teacher?.classId, students.length]); // depend on students.length

  const handleAttendanceChange = (studentId, status) => {
    if (readOnlyMode) return;
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    );
  };

  const handleMarkAll = (status) => {
    if (readOnlyMode) return;
    setStudents((prev) => prev.map((s) => ({ ...s, status })));
  };

  const handleSave = () => {
    if (!teacher.classId) return;

    const payload = {
      schoolId: teacher.schoolId,
      classId: teacher.classId,
      sectionId: teacher.sectionId,
      teacherId: teacher.id,
      date: isoDate,
      attendance: students.map((s) => ({
        studentId: s.id,
        status: s.status,
        teacherId: teacher.id,
      })),
    };

    fetch(`${API_BASE}/api/attendance/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          Alert.alert("Success", data.message);
          setAttendanceSaved(true);
          setReadOnlyMode(true);
          setIsEditing(false);
        }
      })
      .catch((err) => {
        console.error(err);
        Alert.alert("Error", "Failed to save attendance");
      });
  };

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loadingStudents) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity
          style={styles.datePickerCard}
          onPress={() => setShowCalendar(true)}
        >
          <Text style={styles.datePickerText}>
            📅{" "}
            {selectedDate.toLocaleDateString("en-CA", {
              year: "numeric",
              month: "short",
              day: "2-digit",
            })}
          </Text>
        </TouchableOpacity>
        <Modal
          isVisible={showCalendar}
          onBackdropPress={() => setShowCalendar(false)}
        >
          <View style={styles.calendarModal}>
            <Calendar
              onDayPress={(day) => {
                setSelectedDate(new Date(day.dateString));
                setShowCalendar(false);
              }}
              markedDates={{
                [isoDate]: { selected: true, selectedColor: "#24786D" },
              }}
              maxDate={new Date().toISOString().split("T")[0]}
            />
          </View>
        </Modal>

        <View style={styles.searchBarContainer}>
          <TextInput
            style={styles.searchBar}
            placeholder="Search by name"
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#888"
          />
        </View>

        <View style={styles.headerRow}>
          <Text style={styles.headerText}>Students ({filtered.length})</Text>
          <TouchableOpacity
            onPress={() => handleMarkAll("present")}
            disabled={readOnlyMode}
          >
            <Text style={[styles.markAll, readOnlyMode && { color: "#ccc" }]}>
              Mark all Present
            </Text>
          </TouchableOpacity>
        </View>

        {readOnlyMode && (
          <Text
            style={{ textAlign: "center", color: "#888", marginBottom: 10 }}
          >
            Attendance is view-only for this date.
          </Text>
        )}

        {loadingAttendance && (
          <ActivityIndicator size="small" style={{ marginVertical: 10 }} />
        )}

        {filtered.map((s) => (
          <View key={s.id} style={styles.studentRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.studentName}>{s.name}</Text>
              <View
                style={[
                  styles.statusChip,
                  {
                    backgroundColor:
                      statusColors[s.status] || statusColors.unmarked,
                  },
                ]}
              >
                <Text
                  style={{
                    color:
                      statusTextColors[s.status] || statusTextColors.unmarked,
                    fontWeight: "bold",
                    fontSize: 12,
                  }}
                >
                  {s.status === "present"
                    ? "Present"
                    : s.status === "absent"
                    ? "Absent"
                    : s.status === "permission"
                    ? "Permission"
                    : "Not Marked"}
                </Text>
              </View>
            </View>
            <View style={styles.actionButtons}>
              {["present", "absent", "permission"].map((status, idx) => (
                <TouchableOpacity
                  key={idx}
                  disabled={readOnlyMode}
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: statusColors[status],
                      opacity: readOnlyMode ? 0.4 : 1,
                    },
                  ]}
                  onPress={() => handleAttendanceChange(s.id, status)}
                >
                  <Text
                    style={{
                      color: statusTextColors[status],
                      fontWeight: "bold",
                    }}
                  >
                    {status === "present"
                      ? "✓"
                      : status === "absent"
                      ? "✗"
                      : "🖋️"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.fabContainer}>
        {isToday(selectedDate) && attendanceSaved && !isEditing ? (
          <Button
            mode="contained"
            style={[styles.fab, { backgroundColor: "#FFA000" }]}
            onPress={() => {
              setReadOnlyMode(false);
              setIsEditing(true);
            }}
          >
            Edit
          </Button>
        ) : (
          <Button
            mode="contained"
            style={styles.fab}
            onPress={
              isPastDate
                ? null // Past dates: Done button, no action
                : readOnlyMode
                ? null
                : handleSave
            }
            disabled={isPastDate || readOnlyMode}
          >
            {isPastDate ? "Done" : readOnlyMode ? "Done" : "Submit"}
          </Button>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 100, backgroundColor: "#F8F9FB" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  datePickerCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  datePickerText: { fontSize: 16, color: "#333" },
  calendarModal: { backgroundColor: "#fff", borderRadius: 12, padding: 10 },
  searchBarContainer: { marginBottom: 10 },
  searchBar: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    color: "#222",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  headerText: { fontWeight: "bold", fontSize: 16, color: "#222" },
  markAll: { color: "#24786D", fontWeight: "bold", fontSize: 14 },
  studentRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    elevation: 2,
  },
  studentName: { fontWeight: "bold", fontSize: 15, color: "#222" },
  statusChip: {
    alignSelf: "flex-start",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 2,
  },
  actionButtons: { flexDirection: "row", marginLeft: 8 },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
  },
  fabContainer: {
    position: "absolute",
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  fab: {
    borderRadius: 24,
    backgroundColor: "#7C4DFF",
    paddingHorizontal: 36,
  },
});

export default Attendance;
