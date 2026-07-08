const supabase = require("../supabaseClient");

// Save attendance data for a specific class on a specific date
exports.saveAttendance = async (req, res) => {
  const { schoolId, classId, sectionId, date, attendance } = req.body;

  try {
    if (!schoolId || !classId || !sectionId || !date || !attendance) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const attendanceData = attendance.map((entry) => ({
      student_id: entry.studentId,
      teacher_id: entry.teacherId || null, // Optional
      school_id: schoolId,
      section_id: sectionId,
      class_id: classId,
      status: entry.status,
      date,
    }));

    const { error } = await supabase.from("attendance").insert(attendanceData);

    if (error) {
      console.error("Save Attendance Error:", error.message);
      return res.status(500).json({ message: "Failed to save attendance" });
    }

    return res.status(200).json({ message: "Attendance saved successfully" });
  } catch (err) {
    console.error("Save Attendance Exception:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get attendance for a class on a specific date
exports.getAttendance = async (req, res) => {
  const { schoolId, classId, sectionId, date } = req.query;

  try {
    if (!schoolId || !classId || !sectionId || !date) {
      return res.status(400).json({ message: "Missing classId or date" });
    }

    const { data, error } = await supabase
      .from("attendance")
      .select("*")
      .eq("school_id", schoolId)
      .eq("class_id", classId)
      .eq("section_id", sectionId)
      .eq("date", date);

    if (error) {
      console.error("Get Attendance Error:", error.message);
      return res.status(500).json({ message: "Failed to retrieve attendance" });
    }

    return res.status(200).json({ data });
  } catch (err) {
    console.error("Get Attendance Exception:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// Update a student's attendance for a specific date
exports.updateAttendance = async (req, res) => {
  const { studentId, date, status, classId, sectionId, schoolId } = req.body;

  if (!studentId || !date || !status || !classId || !sectionId || !schoolId) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const { error } = await supabase
      .from("attendance")
      .update({ status })
      .match({
        student_id: studentId,
        date,
        class_id: classId,
        section_id: sectionId,
        school_id: schoolId,
      });

    if (error) {
      console.error("Update Attendance Error:", error.message);
      return res.status(500).json({ message: "Failed to update attendance" });
    }

    return res.status(200).json({ message: "Attendance updated successfully" });
  } catch (err) {
    console.error("Update Attendance Exception:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// Delete a student's attendance for a specific date
exports.deleteAttendance = async (req, res) => {
  const { schoolId, classId, sectionId, studentId, date } = req.query;

  if (!schoolId || !classId || !sectionId || !date) {
    return res
      .status(400)
      .json({ message: "Missing required query parameters" });
  }

  try {
    const query = supabase
      .from("attendance")
      .delete()
      .eq("school_id", schoolId)
      .eq("class_id", classId)
      .eq("section_id", sectionId)
      .eq("date", date);

    if (studentId !== "ALL") {
      query.eq("student_id", studentId);
    }

    const { error } = await query;

    if (error) {
      console.error("Delete Attendance Error:", error.message);
      return res.status(500).json({ message: "Failed to delete attendance" });
    }

    return res.status(200).json({ message: "Attendance deleted successfully" });
  } catch (err) {
    console.error("Delete Attendance Exception:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};
