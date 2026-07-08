const express = require("express");
const router = express.Router();
const admin = require("../config/firebase");

// Generate a random passcode
function generatePasscode() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
}

// Get all classes for a school
router.get("/schools/:schoolId/classes", async (req, res) => {
  try {
    const { schoolId } = req.params;
    const classesSnap = await admin
      .firestore()
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .get();
    const classes = classesSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.json({ classes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all sections for a class
router.get("/schools/:schoolId/classes/:classId/sections", async (req, res) => {
  try {
    const { schoolId, classId } = req.params;
    const sectionsSnap = await admin
      .firestore()
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId)
      .collection("sections")
      .get();
    const sections = sectionsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.json({ sections });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all teachers for a section
router.get(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/teachers",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId } = req.params;
      const teachersSnap = await admin
        .firestore()
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("teachers")
        .get();
      const teachers = teachersSnap.docs
        .filter((doc) => doc.id !== "_placeholder")
        .map((doc) => ({ id: doc.id, ...doc.data() }));
      res.json({ teachers });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Get all students for a section
router.get(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/students",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId } = req.params;
      const studentsSnap = await admin
        .firestore()
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("students")
        .get();
      const students = studentsSnap.docs
        .filter((doc) => doc.id !== "_placeholder")
        .map((doc) => ({ id: doc.id, ...doc.data() }));
      res.json({ students });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Add a new section to a class
router.post(
  "/schools/:schoolId/classes/:classId/sections",
  async (req, res) => {
    try {
      const { schoolId, classId } = req.params;
      const { name } = req.body;
      const db = admin.firestore();
      const sectionRef = db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc();
      const sectionData = {
        name,
        classId,
        schoolId,
        isDefault: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        teacherCount: 0,
        studentCount: 0,
        status: "active",
      };
      await sectionRef.set(sectionData);
      res.json({ section: { id: sectionRef.id, ...sectionData } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Add a teacher to a section
router.post(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/teachers",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId } = req.params;
      const { name, email, phone, subject, isHomeroom } = req.body;
      const db = admin.firestore();

      // Fetch names
      const [schoolSnap, classSnap, sectionSnap] = await Promise.all([
        db.collection("schools").doc(schoolId).get(),
        db
          .collection("schools")
          .doc(schoolId)
          .collection("classes")
          .doc(classId)
          .get(),
        db
          .collection("schools")
          .doc(schoolId)
          .collection("classes")
          .doc(classId)
          .collection("sections")
          .doc(sectionId)
          .get(),
      ]);
      const schoolName =
        schoolSnap.data()?.name || schoolSnap.data()?.schoolName || "";
      const className =
        classSnap.data()?.name || classSnap.data()?.className || "";
      const sectionName =
        sectionSnap.data()?.name || classSnap.data()?.sectionName || "";

      const teacherRef = db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("teachers")
        .doc();

      const teacherId = teacherRef.id;

      const passcode = generatePasscode();
      const teacherData = {
        teacherId,
        name,
        email,
        phone,
        subject,
        passcode,
        password: "",
        passcodeUsed: false,
        hasSetPassword: false,
        isHomeroom: !!isHomeroom,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        status: "pending",
        classId,
        sectionId,
        schoolId,
        schoolName,
        className,
        sectionName,
      };

      await teacherRef.set(teacherData);
      res.json({ teacher: { id: teacherRef.id, ...teacherData } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

router.post(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/students",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId } = req.params;
      const { name, email, phone } = req.body;
      const db = admin.firestore();

      // Fetch names (handle both 'name' and 'schoolName' etc.)
      const [schoolSnap, classSnap, sectionSnap] = await Promise.all([
        db.collection("schools").doc(schoolId).get(),
        db
          .collection("schools")
          .doc(schoolId)
          .collection("classes")
          .doc(classId)
          .get(),
        db
          .collection("schools")
          .doc(schoolId)
          .collection("classes")
          .doc(classId)
          .collection("sections")
          .doc(sectionId)
          .get(),
      ]);
      const schoolName =
        schoolSnap.data()?.name || schoolSnap.data()?.schoolName || "";
      const className =
        classSnap.data()?.name || classSnap.data()?.className || "";
      const sectionName =
        sectionSnap.data()?.name || sectionSnap.data()?.sectionName || "";

      const studentRef = db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("students")
        .doc();

      const studentId = studentRef.id;

      const passcode = generatePasscode();
      const studentData = {
        studentId,
        name,
        email,
        phone,
        passcode,
        password: "",
        passcodeUsed: false,
        hasSetPassword: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        classId,
        sectionId,
        schoolId,
        // Add names
        schoolName,
        className,
        sectionName,
      };

      await studentRef.set(studentData);
      res.json({ student: { id: studentRef.id, ...studentData } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Update a teacher
router.put(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/teachers/:teacherId",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId, teacherId } = req.params;
      const { name, email, subject, isHomeroom } = req.body;
      const db = admin.firestore();
      const teachersRef = db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("teachers");
      const classRef = db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId);

      // If isHomeroom, set all others to false using a batch
      if (isHomeroom) {
        const snapshot = await teachersRef.get();
        const batch = db.batch();
        snapshot.forEach((doc) => {
          if (doc.id !== teacherId) {
            batch.update(teachersRef.doc(doc.id), { isHomeroom: false });
          }
        });
        await batch.commit();
      }

      const teacherRef = teachersRef.doc(teacherId);
      await teacherRef.update({
        name,
        email,
        subject,
        isHomeroom: !!isHomeroom,
      });

      // If homeroom, update classTeacher field in class doc
      if (isHomeroom) {
        await classRef.update({ classTeacher: teacherId });
      } else {
        // If no teacher is homeroom in this section, clear classTeacher
        const snapshot = await teachersRef
          .where("isHomeroom", "==", true)
          .get();
        if (snapshot.empty) {
          await classRef.update({ classTeacher: null });
        }
      }

      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Delete a teacher
router.delete(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/teachers/:teacherId",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId, teacherId } = req.params;
      const db = admin.firestore();
      await db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("teachers")
        .doc(teacherId)
        .delete();
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Update a student
router.put(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/students/:studentId",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId, studentId } = req.params;
      const { name, email, phone } = req.body;
      const db = admin.firestore();
      const studentRef = db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("students")
        .doc(studentId);
      await studentRef.update({ name, email, phone });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Delete a student
router.delete(
  "/schools/:schoolId/classes/:classId/sections/:sectionId/students/:studentId",
  async (req, res) => {
    try {
      const { schoolId, classId, sectionId, studentId } = req.params;
      const db = admin.firestore();
      await db
        .collection("schools")
        .doc(schoolId)
        .collection("classes")
        .doc(classId)
        .collection("sections")
        .doc(sectionId)
        .collection("students")
        .doc(studentId)
        .delete();
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
