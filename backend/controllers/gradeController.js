const supabase = require("../supabaseClient");

// 📥 Teacher submits or updates grades (single or multiple)
exports.submitGrades = async (req, res) => {
  let gradesData = req.body;

  // Convert single grade to array for uniform processing
  if (!Array.isArray(gradesData)) {
    gradesData = [gradesData];
  }

  // Validate each grade record
  const validatedGrades = gradesData.map((grade) => {
    return {
      school_id: grade.schoolId,
      class_id: grade.classId,
      section_id: grade.sectionId,
      student_id: grade.studentId,
      teacher_email: grade.teacherEmail, // <-- use teacher_email
      semester: grade.semester,
      subjects: grade.grades, // or adjust as needed
      average: grade.grades?.average,
      updated_at: new Date().toISOString(),
    };
  });

  // Upsert in batches (Supabase has a limit of 500 records per insert)
  const batchSize = 100; // Adjust based on your needs
  const results = [];
  const errors = [];

  for (let i = 0; i < validatedGrades.length; i += batchSize) {
    const batch = validatedGrades.slice(i, i + batchSize);

    const { data, error } = await supabase.from("grades").upsert(batch, {
      onConflict: ["student_id", "section_id", "semester"],
    });

    if (error) {
      errors.push({
        batch: i,
        error: error.message,
      });
    } else {
      results.push(...(data || []));
    }
  }

  if (errors.length > 0) {
    return res.status(207).json({
      // 207 Multi-Status
      message: "Some grades failed to process",
      success_count: results.length,
      failed_count: errors.length,
      errors: errors,
      successful_records: results,
    });
  }

  res.json({
    message: `Successfully processed ${results.length} grade records`,
    data: results,
  });
};

// 📤 Get grades for a student
exports.getGrades = async (req, res) => {
  const { student_id } = req.params;

  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .eq("student_id", student_id);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

// 📘 Get grades by student_id and semester
exports.getGradesBySemester = async (req, res) => {
  const { student_id, semester } = req.query;

  if (!student_id || !semester) {
    return res
      .status(400)
      .json({ error: "student_id and semester are required" });
  }

  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .eq("student_id", student_id)
    .eq("semester", semester);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  if (!data || data.length === 0) {
    return res.status(404).json({
      message: "No grade data found for the student in this semester.",
    });
  }

  return res.status(200).json(data);
};

// 🔁 Update grade by ID
exports.updateGradeById = async (req, res) => {
  const { id } = req.params;
  const { subjects, average } = req.body;

  const { data, error } = await supabase
    .from("grades")
    .update({ subjects, average })
    .eq("id", id);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

// ❌ Delete grade by ID

exports.deleteGradeById = async (req, res) => {
  const { id } = req.params;

  // First, check if it exists
  const { data: existingData, error: fetchError } = await supabase
    .from("grades")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError) {
    return res.status(404).json({ message: "No data found to be deleted." });
  }

  // Then, delete it
  const { data, error: deleteError } = await supabase
    .from("grades")
    .delete()
    .eq("id", id);

  if (deleteError) return res.status(400).json({ error: deleteError.message });

  res.json({ message: "Grade deleted", data: existingData });
};

// get grades for section

// Get all grades for a section/semester (flexible ID support)
exports.getGradesBySection = async (req, res) => {
  const { school_id, class_id, section_id, semester } = req.query;

  // Validate required fields
  if (!school_id || !class_id || !section_id || !semester) {
    return res.status(400).json({
      error: "school_id, class_id, section_id, and semester are required",
    });
  }

  // Convert semester to number (if sent as string)
  const semesterNum = Number(semester);
  if (semesterNum !== 1 && semesterNum !== 2) {
    return res.status(400).json({
      error: "semester must be 1 or 2",
    });
  }

  // Fetch grades (IDs treated as text)
  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .eq("school_id", school_id.toString()) // Ensure string comparison
    .eq("class_id", class_id.toString())
    .eq("section_id", section_id.toString())
    .eq("semester", semesterNum);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  if (!data || data.length === 0) {
    return res.status(404).json({
      message: "No grades found for this section/semester.",
    });
  }

  res.status(200).json(data);
};

exports.markGradeAsSeen = async (req, res) => {
  const { student_id, semester } = req.body;

  if (!student_id || !semester) {
    return res
      .status(400)
      .json({ error: "student_id and semester are required" });
  }

  try {
    const { data, error } = await supabase
      .from("grades")
      .update({
        seenbyparent: true, // use correct DB column name
        seenat: new Date().toISOString(),
      })
      .eq("student_id", student_id.toString())
      .eq("semester", Number(semester));

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!data || data.length === 0) {
      return res
        .status(404)
        .json({ message: "No grades found to mark as seen" });
    }

    res.json({ message: "Grades marked as seen", updatedRecords: data });
  } catch (err) {
    console.error("Error marking grades as seen:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
