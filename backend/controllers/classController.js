const admin = require("firebase-admin");

/**
 * Creates a new school with complete nested structure
 * @param {string} userId - The ID of the user creating the school
 * @param {string} schoolName - Name of the school to create
 * @returns {Promise<string>} The ID of the created school
 */
exports.createSchoolStructure = async function (userId, schoolName) {
  const db = admin.firestore();
  const batch = db.batch();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  // 1. Create School Document
  const schoolRef = db.collection("schools").doc(userId);
  batch.set(
    schoolRef,
    {
      name: schoolName,
      ownerId: userId,
      createdAt: timestamp,
      updatedAt: timestamp,
      classCount: 0,
      status: "active",
    },
    { merge: true }
  );

  // 2. Create School-wide Calendar Feature
  const calendarRef = schoolRef.collection("features").doc("calendar");
  batch.set(calendarRef, {
    type: "Calendar",
    schoolId: schoolRef.id,
    data: {
      events: [],
      holidays: [],
      schedule: [],
      lastUpdated: null,
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  console.log("✅ School-wide calendar feature created");

  const classes = ["Nursery", "KG-1", "KG-2"];
  const classFeatureTemplates = {
    Materials: { supplies: [], resources: [], tools: [], lastUpdated: null },
  };

  const sectionFeatureTemplates = {
    Task: { assignments: [], dueDates: [], lastUpdated: null },
    Attendance: { present: [], absent: [], lastUpdated: null },
    Trade: { scores: [], reports: [], averages: [], lastUpdated: null },
  };

  try {
    for (const className of classes) {
      // 3. Create Class Document
      const classRef = schoolRef.collection("classes").doc();
      batch.set(classRef, {
        name: className,
        schoolId: schoolRef.id,
        classTeacher: null,
        sectionCount: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
        status: "active",
      });
      console.log(`✅ Class created: ${className}`);

      // 4. Create Class-level Materials Feature
      const materialsRef = classRef.collection("features").doc("materials");
      batch.set(materialsRef, {
        type: "Materials",
        classId: classRef.id,
        schoolId: schoolRef.id,
        data: classFeatureTemplates.Materials,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      console.log(`✅ Materials feature created for class: ${className}`);

      // 5. Create Default Section
      const sectionRef = classRef.collection("sections").doc();
      batch.set(sectionRef, {
        name: "Section 1",
        classId: classRef.id,
        schoolId: schoolRef.id,
        isDefault: true,
        createdAt: timestamp,
        updatedAt: timestamp,
        teacherCount: 0,
        studentCount: 0,
        status: "active",
      });
      console.log(`✅ Section created for class: ${className}`);

      // 6. Create Section-level Features (Task, Attendance, Trade)
      for (const [featureName, featureData] of Object.entries(
        sectionFeatureTemplates
      )) {
        const featureRef = sectionRef
          .collection("features")
          .doc(featureName.toLowerCase());
        batch.set(featureRef, {
          type: featureName,
          sectionId: sectionRef.id,
          classId: classRef.id,
          schoolId: schoolRef.id,
          data: featureData,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
        console.log(
          `✅ ${featureName} feature created for section in class ${className}`
        );
      }

      // 7. Create empty teachers and students subcollections
      const teachersRef = sectionRef.collection("teachers").doc("_placeholder");
      batch.set(teachersRef, { placeholder: true });

      const studentsRef = sectionRef.collection("students").doc("_placeholder");
      batch.set(studentsRef, { placeholder: true });

      // Increment school's class count
      batch.update(schoolRef, {
        classCount: admin.firestore.FieldValue.increment(1),
        updatedAt: timestamp,
      });
    }

    await batch.commit();
    console.log("🎉 School structure created successfully!");
    return schoolRef.id;
  } catch (error) {
    console.error("Error creating school structure:", error);
    throw new Error("Failed to create school structure");
  }
};

/**
 * Assigns a class teacher with full permissions
 * @param {string} schoolId - ID of the school
 * @param {string} classId - ID of the class
 * @param {string} teacherId - ID of the teacher user
 * @param {Object} teacherData - Additional teacher data
 * @returns {Promise<void>}
 */
exports.assignClassTeacher = async function (
  schoolId,
  classId,
  teacherId,
  teacherData = {}
) {
  const db = admin.firestore();
  const batch = db.batch();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  const classRef = db
    .collection("schools")
    .doc(schoolId)
    .collection("classes")
    .doc(classId);

  // 1. Update class document with class teacher reference
  batch.update(classRef, {
    classTeacher: teacherId,
    updatedAt: timestamp,
  });

  // 2. Add to class-level teachers subcollection
  const teacherRef = classRef.collection("teachers").doc(teacherId);
  batch.set(teacherRef, {
    ...teacherData,
    teacherId: teacherId,
    userId: teacherId,
    schoolId: schoolId,
    classId: classId,
    isClassTeacher: true,
    permissions: {
      manageMaterials: true, // Can manage class-level materials
      manageSections: true,
      manageTeachers: true,
      manageStudents: true,
      manageTrade: true, // Can manage section-level trade
      manageTask: true, // Can manage section-level tasks
      manageAttendance: true, // Can manage section-level attendance
    },
    assignedAt: timestamp,
    updatedAt: timestamp,
    status: "active",
  });

  try {
    await batch.commit();
  } catch (error) {
    console.error("Error assigning class teacher:", error);
    throw new Error("Failed to assign class teacher");
  }
};

/**
 * Adds a teacher to a specific section with custom permissions
 * @param {string} schoolId - ID of the school
 * @param {string} classId - ID of the class
 * @param {string} sectionId - ID of the section
 * @param {string} teacherId - ID of the teacher user
 * @param {Object} permissions - Permission settings
 * @param {Object} teacherData - Additional teacher data including isHomeroomTeacher
 * @returns {Promise<void>}
 */

exports.addSectionTeacher = async function (
  schoolId,
  classId,
  sectionId,
  teacherId,
  permissions = {},
  teacherData = {}
) {
  const db = admin.firestore();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  if (!teacherData.email) {
    return { success: false, message: "Teacher email is required" };
  }

  const sectionRef = db
    .collection("schools")
    .doc(schoolId)
    .collection("classes")
    .doc(classId)
    .collection("sections")
    .doc(sectionId);

  const teachersCollection = sectionRef.collection("teachers");

  try {
    // Check if email already exists in this section
    const existingTeachers = await teachersCollection
      .where("email", "==", teacherData.email.toLowerCase())
      .limit(1)
      .get();

    if (!existingTeachers.empty) {
      return {
        success: false,
        message: "Teacher with this email already exists in this section.",
      };
    }

    // Add teacher document using teacherId as doc ID
    const teacherRef = teachersCollection.doc(teacherId);

    await teacherRef.set({
      ...teacherData,
      teacherId,
      userId: teacherId,
      email: teacherData.email.toLowerCase(),
      schoolId,
      classId,
      sectionId,
      isClassTeacher: teacherData.isHomeroomTeacher || false,
      permissions: {
        manageMaterials: permissions.manageMaterials || false,
        manageTrade: permissions.manageTrade || false,
        manageTask: permissions.manageTask || false,
        manageAttendance: permissions.manageAttendance || false,
        manageStudents: permissions.manageStudents || false,
      },
      assignedAt: timestamp,
      updatedAt: timestamp,
      status: "active",
    });

    // Update teacher count in section
    await sectionRef.update({
      teacherCount: admin.firestore.FieldValue.increment(1),
      updatedAt: timestamp,
    });

    return { success: true, message: "Teacher added successfully" };
  } catch (error) {
    console.error("Error adding section teacher:", error);
    return { success: false, message: "Error adding teacher", error };
  }
};

/**
 * Updates a section teacher including homeroom teacher status
 * @param {string} schoolId - ID of the school
 * @param {string} classId - ID of the class
 * @param {string} sectionId - ID of the section
 * @param {string} teacherId - ID of the teacher user
 * @param {Object} updates - Updates to apply including isHomeroomTeacher
 * @returns {Promise<void>}
 */
exports.updateSectionTeacher = async function (
  schoolId,
  classId,
  sectionId,
  teacherId,
  updates = {}
) {
  const db = admin.firestore();
  const batch = db.batch();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  const sectionRef = db
    .collection("schools")
    .doc(schoolId)
    .collection("classes")
    .doc(classId)
    .collection("sections")
    .doc(sectionId);

  const teacherRef = sectionRef.collection("teachers").doc(teacherId);

  // If this teacher is being set as homeroom teacher, we need to update others
  if (updates.isHomeroomTeacher === true) {
    // Get all teachers in this section
    const teachersSnapshot = await sectionRef.collection("teachers").get();

    // Update all other teachers to set isHomeroomTeacher to false
    teachersSnapshot.forEach((doc) => {
      if (doc.id !== teacherId) {
        const otherTeacherRef = sectionRef.collection("teachers").doc(doc.id);
        batch.update(otherTeacherRef, {
          isHomeroomTeacher: false,
          updatedAt: timestamp,
        });
      }
    });

    // Also update the class document if this is a class teacher
    const classRef = db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId);
    batch.update(classRef, {
      classTeacher: teacherId,
      updatedAt: timestamp,
    });

    // Ensure isClassTeacher is also set to true
    updates.isClassTeacher = true;
  }

  // Update the teacher document
  batch.update(teacherRef, {
    ...updates,
    updatedAt: timestamp,
  });

  try {
    await batch.commit();
  } catch (error) {
    console.error("Error updating section teacher:", error);
    throw new Error("Failed to update section teacher");
  }
};

/**
 * Adds a student to a specific section
 * @param {string} schoolId - ID of the school
 * @param {string} classId - ID of the class
 * @param {string} sectionId - ID of the section
 * @param {string} studentId - ID of the student (can be auto-generated)
 * @param {Object} studentData - Student information
 * @returns {Promise<void>}
 */
exports.addStudent = async function (
  schoolId,
  classId,
  sectionId,
  studentId,
  studentData = {}
) {
  const db = admin.firestore();
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  const sectionRef = db
    .collection("schools")
    .doc(schoolId)
    .collection("classes")
    .doc(classId)
    .collection("sections")
    .doc(sectionId);

  const studentRef = sectionRef.collection("students").doc(studentId);

  try {
    const studentDoc = await studentRef.get();

    if (studentDoc.exists) {
      // Student already exists — don't add again
      return { success: false, message: "Student already exists" };
    }

    // Add student since they don't exist yet
    await studentRef.set({
      ...studentData,
      studentId,
      schoolId,
      classId,
      sectionId,
      enrolledAt: timestamp,
      updatedAt: timestamp,
      status: "active",
    });

    // Update student count in section
    await sectionRef.update({
      studentCount: admin.firestore.FieldValue.increment(1),
      updatedAt: timestamp,
    });

    return { success: true, message: "Student added successfully" };
  } catch (error) {
    console.error("Error adding student:", error);
    return { success: false, message: "Error adding student", error };
  }
};

// DELETE a section from a class
exports.deleteSection = async (req, res) => {
  const { schoolId, classId, sectionId } = req.params;

  if (!schoolId || !classId || !sectionId) {
    return res.status(400).json({ error: "Missing parameters" });
  }

  try {
    const db = admin.firestore();
    const sectionsRef = db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId)
      .collection("sections");

    // Get count of sections
    const snapshot = await sectionsRef.get();

    if (snapshot.size <= 1) {
      return res.status(400).json({
        error:
          "At least one section is required. You can't delete the last section.",
      });
    }

    // Delete the section
    await sectionsRef.doc(sectionId).delete();

    res.status(200).json({ message: "Section deleted successfully" });
  } catch (error) {
    console.error("Error deleting section:", error);
    res.status(500).json({ error: "Failed to delete section" });
  }
};

exports.createDefaultClassesForUserId = exports.createSchoolStructure;
