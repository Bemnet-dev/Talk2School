const { db, transporter } = require("../utils/firebaseAdmin"); // Use shared transporter
const admin = require("firebase-admin");
const bcrypt = require("bcryptjs");

// Get classes and sections for a school
exports.getSchoolClasses = async (req, res) => {
  const { schoolKey } = req.params;

  try {
    // Find school by key
    const schoolSnap = await db
      .collection("schools")
      .where("schoolKey", "==", schoolKey)
      .limit(1)
      .get();

    if (schoolSnap.empty) {
      return res.status(404).json({ error: "School not found" });
    }

    const schoolId = schoolSnap.docs[0].id;

    // Get all classes and their sections
    const classesSnap = await db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .get();

    const classes = await Promise.all(
      classesSnap.docs.map(async (classDoc) => {
        const sectionsSnap = await classDoc.ref.collection("sections").get();
        return {
          id: classDoc.id,
          name: classDoc.data().name,
          sections: sectionsSnap.docs.map((section) => ({
            id: section.id,
            name: section.data().name,
          })),
        };
      })
    );

    // FIX: Return schoolId as well
    res.json({ schoolId, classes });
  } catch (error) {
    console.error("Error fetching classes:", error);
    res.status(500).json({ error: "Failed to fetch classes" });
  }
};

// Updated parent signup
exports.parentSignUp = async (req, res) => {
  const { email, accessCode, schoolKey, classId, sectionId, password } =
    req.body;

  if (
    !email ||
    !accessCode ||
    !schoolKey ||
    !classId ||
    !sectionId ||
    !password
  ) {
    return res.status(400).json({
      error: "All fields are required",
    });
  }

  try {
    // Verify student exists in the specified class/section
    const studentQuery = db
      .collection("schools")
      .doc(schoolKey)
      .collection("classes")
      .doc(classId)
      .collection("sections")
      .doc(sectionId)
      .collection("students")
      .where("email", "==", email)
      .where("passcode", "==", accessCode)
      .limit(1);

    const snapshot = await studentQuery.get();

    if (snapshot.empty) {
      return res.status(401).json({
        error: "Invalid email or access code for selected class/section",
      });
    }

    const studentDoc = snapshot.docs[0];

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update student record
    await studentDoc.ref.update({
      parentRegistered: true,
      parentRegisteredAt: admin.firestore.FieldValue.serverTimestamp(),
      hasSetPassword: true,
      passcodeUsed: true,
      password: hashedPassword,
    });

    return res.status(200).json({
      message: "Registration successful",
    });
  } catch (error) {
    console.error("Parent signup error:", error);
    return res.status(500).json({ error: "Failed to complete registration" });
  }
};

exports.parentLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    // Search all schools, classes, sections for the student with this email
    const schoolsSnap = await db.collection("schools").get();
    let studentDoc = null;
    let sectionRef = null;

    for (const school of schoolsSnap.docs) {
      const classesSnap = await school.ref.collection("classes").get();
      for (const classDoc of classesSnap.docs) {
        const sectionsSnap = await classDoc.ref.collection("sections").get();
        for (const sectionDoc of sectionsSnap.docs) {
          const studentsSnap = await sectionDoc.ref
            .collection("students")
            .where("email", "==", email)
            .limit(1)
            .get();
          if (!studentsSnap.empty) {
            studentDoc = studentsSnap.docs[0];
            sectionRef = sectionDoc.ref;
            break;
          }
        }
        if (studentDoc) break;
      }
      if (studentDoc) break;
    }

    if (!studentDoc) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const student = studentDoc.data();
    const isMatch = await bcrypt.compare(password, student.password || "");
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Fetch the homeroom teacher for the same section
    let homeroomTeacher = null;
    if (sectionRef) {
      const teachersSnap = await sectionRef
        .collection("teachers")
        .where("isHomeroom", "==", true)
        .limit(1)
        .get();
      if (!teachersSnap.empty) {
        const teacherDoc = teachersSnap.docs[0];
        const teacherData = teacherDoc.data();
        homeroomTeacher = {
          id: teacherDoc.id,
          name: teacherData.name,
          email: teacherData.email,
          subject: teacherData.subject || "",
          phone: teacherData.phone || "",
          schoolId: teacherData.schoolId,
          classId: teacherData.classId,
          sectionId: teacherData.sectionId,
          teacherId: teacherData.teacherId,
        };
      }
    }

    // Optionally, return student info (never return password)
    return res.status(200).json({
      message: "Login successful",
      student: {
        email: student.email,
        name: student.name,
        phone: student.phone,
        schoolId: student.schoolId,
        classId: student.classId,
        sectionId: student.sectionId,
        className: student.className,
        sectionName: student.sectionName,
        studentId: student.studentId,
      },
      homeroomTeacher,
    });
  } catch (error) {
    console.error("Parent login error:", error);
    return res.status(500).json({ error: "Failed to login" });
  }
};

// Send OTP for parent password reset
exports.requestParentPasswordReset = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    // Find the student document by parent email
    let studentDoc = null;
    let studentData = null;
    let schoolId, classId, sectionId;
    const schoolsSnap = await db.collection("schools").get();
    for (const school of schoolsSnap.docs) {
      const classesSnap = await school.ref.collection("classes").get();
      for (const classDoc of classesSnap.docs) {
        const sectionsSnap = await classDoc.ref.collection("sections").get();
        for (const sectionDoc of sectionsSnap.docs) {
          const studentsSnap = await sectionDoc.ref
            .collection("students")
            .where("email", "==", email)
            .limit(1)
            .get();
          if (!studentsSnap.empty) {
            studentDoc = studentsSnap.docs[0];
            studentData = studentDoc.data();
            schoolId = school.id;
            classId = classDoc.id;
            sectionId = sectionDoc.id;
            break;
          }
        }
        if (studentDoc) break;
      }
      if (studentDoc) break;
    }
    if (!studentDoc) {
      return res.status(404).json({ error: "Parent email not found" });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Store OTP in Firestore
    await db.collection("parent_password_resets").doc(email).set({
      otp,
      expiresAt,
      studentId: studentDoc.id,
      schoolId,
      classId,
      sectionId,
    });

    // --- SEND EMAIL WITH OTP (like TeacherAuthController) ---
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Your Password Reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c3e50;">Password Reset Request</h2>
          <p>Hello ${studentData.name || "Parent"},</p>
          <p>We received a request to reset your password. Here's your one-time password (OTP):</p>
          <div style="background: #f8f9fa; padding: 20px; text-align: center; margin: 20px 0; font-size: 24px; font-weight: bold; letter-spacing: 2px;">
            ${otp}
          </div>
          <p>This OTP will expire in 5 minutes. If you didn't request this, please ignore this email.</p>
          <p>Thank you,<br>The School Team</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({
      success: true,
      message: "OTP sent to your email address",
    });
  } catch (error) {
    console.error("Parent password reset request error:", error);
    res.status(500).json({ error: "Failed to process password reset request" });
  }
};

// Verify OTP and reset parent password
exports.verifyParentResetOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }
  try {
    // Get the stored OTP document
    const resetDoc = await db.collection("parent_password_resets").doc(email).get();
    if (!resetDoc.exists) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }
    const { otp: storedOtp, expiresAt, studentId, schoolId, classId, sectionId } = resetDoc.data();

    if (otp !== storedOtp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }
    if (Date.now() > expiresAt) {
      await db.collection("parent_password_resets").doc(email).delete();
      return res.status(400).json({ error: "OTP has expired" });
    }

    // Update password in Firestore
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const studentRef = db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId)
      .collection("sections")
      .doc(sectionId)
      .collection("students")
      .doc(studentId);

    await studentRef.update({
      password: hashedPassword,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Delete OTP after successful reset
    await db.collection("parent_password_resets").doc(email).delete();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Parent password reset verification error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
