const { db, auth, transporter } = require("../utils/firebaseAdmin");
const bcrypt = require("bcryptjs");
const admin = require("firebase-admin");

// Get classes and sections for a school
exports.getClassesFromSchool = async (req, res) => {
  const { schoolKey } = req.params;

  try {
    const schoolSnap = await db
      .collection("schools")
      .where("schoolKey", "==", schoolKey)
      .limit(1)
      .get();

    if (schoolSnap.empty) {
      return res.status(404).json({ error: "School not found" });
    }

    const schoolId = schoolSnap.docs[0].id;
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

    res.json({ schoolId, classes });
  } catch (error) {
    console.error("Error fetching classes:", error);
    res.status(500).json({ error: "Failed to fetch classes" });
  }
};

// Teacher signup
exports.teacherSignUp = async (req, res) => {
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
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const teacherQuery = db
      .collection("schools")
      .doc(schoolKey)
      .collection("classes")
      .doc(classId)
      .collection("sections")
      .doc(sectionId)
      .collection("teachers")
      .where("email", "==", email)
      .where("passcode", "==", accessCode)
      .limit(1);

    const snapshot = await teacherQuery.get();

    if (snapshot.empty) {
      return res.status(401).json({
        error: "Invalid email or access code for selected class/section",
      });
    }

    const teacherDoc = snapshot.docs[0];
    const teacherData = teacherDoc.data();

    if (!teacherData.isHomeroom) {
      return res.status(403).json({
        error: "Signup denied: Only homeroom (class) teachers can sign up.",
        alert:
          "Please contact the school admin if you think this is a mistake.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await teacherDoc.ref.update({
      teacherRegistered: true,
      teacherRegisteredAt: admin.firestore.FieldValue.serverTimestamp(),
      hasSetPassword: true,
      passcodeUsed: true,
      password: hashedPassword,
    });

    return res.status(200).json({
      message: "Registration successful",
    });
  } catch (error) {
    console.error("Teacher signup error:", error);
    return res.status(500).json({ error: "Failed to complete registration" });
  }
};

// Teacher login
exports.teacherLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const schoolsSnap = await db.collection("schools").get();
    let teacherDoc = null;

    for (const school of schoolsSnap.docs) {
      const classesSnap = await school.ref.collection("classes").get();
      for (const classDoc of classesSnap.docs) {
        const sectionsSnap = await classDoc.ref.collection("sections").get();
        for (const sectionDoc of sectionsSnap.docs) {
          const teachersSnap = await sectionDoc.ref
            .collection("teachers")
            .where("email", "==", email)
            .limit(1)
            .get();
          if (!teachersSnap.empty) {
            teacherDoc = teachersSnap.docs[0];
            break;
          }
        }
        if (teacherDoc) break;
      }
      if (teacherDoc) break;
    }

    if (!teacherDoc) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const teacher = teacherDoc.data();
    if (!teacher.isHomeroom) {
      return res.status(403).json({
        error: "Login denied: Only homeroom (class) teachers can log in.",
        alert:
          "Please contact the school admin if you think this is a mistake.",
      });
    }

    const isMatch = await bcrypt.compare(password, teacher.password || "");
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    return res.status(200).json({
      message: "Login successful",
      teacher: {
        id: teacherDoc.id,
        email: teacher.email,
        phone: teacher.phone,
        name: teacher.name,
        schoolId: teacher.schoolId,
        classId: teacher.classId,
        sectionId: teacher.sectionId,
        sectionName: teacher.sectionName,
        className: teacher.className,
        schoolName: teacher.schoolName,
      },
    });
  } catch (error) {
    console.error("Teacher login error:", error);
    return res.status(500).json({ error: "Failed to login" });
  }
};

// Request password reset OTP
exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    // Find teacher in database
    const schoolsSnap = await db.collection("schools").get();
    let teacherDoc = null;
    let teacherData = null;

    for (const school of schoolsSnap.docs) {
      const classesSnap = await school.ref.collection("classes").get();
      for (const classDoc of classesSnap.docs) {
        const sectionsSnap = await classDoc.ref.collection("sections").get();
        for (const sectionDoc of sectionsSnap.docs) {
          const teachersSnap = await sectionDoc.ref
            .collection("teachers")
            .where("email", "==", email)
            .limit(1)
            .get();
          if (!teachersSnap.empty) {
            teacherDoc = teachersSnap.docs[0];
            teacherData = teacherDoc.data();
            break;
          }
        }
        if (teacherDoc) break;
      }
      if (teacherDoc) break;
    }

    if (!teacherDoc) {
      return res.status(404).json({ error: "Teacher not found" });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

    // Store OTP in Firestore
    await db.collection("password_resets").doc(email).set({
      otp,
      expiresAt,
      teacherId: teacherDoc.id,
      schoolId: teacherData.schoolId,
      classId: teacherData.classId,
      sectionId: teacherData.sectionId,
    });

    // Send email with OTP
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Your Password Reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c3e50;">Password Reset Request</h2>
          <p>Hello ${teacherData.name || "Teacher"},</p>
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
    console.error("Password reset request error:", error);
    res.status(500).json({ error: "Failed to process password reset request" });
  }
};

// Verify OTP and reset password

exports.verifyResetOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters" });
  }

  try {
    // Get the stored OTP document
    const resetDoc = await db.collection("password_resets").doc(email).get();

    if (!resetDoc.exists) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    const {
      otp: storedOtp,
      expiresAt,
      teacherId,
      schoolId,
      classId,
      sectionId,
    } = resetDoc.data();

    // Log data for debugging
    console.log("🔍 OTP verification data:", {
      email,
      otpEntered: otp,
      storedOtp,
      expiresAt,
      teacherId,
      schoolId,
      classId,
      sectionId,
    });

    // Verify OTP match
    if (otp !== storedOtp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    // Check OTP expiration
    if (Date.now() > expiresAt) {
      await db.collection("password_resets").doc(email).delete();
      return res.status(400).json({ error: "OTP has expired" });
    }

    // Construct Firestore path to teacher document
    const teacherRef = db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId)
      .collection("sections")
      .doc(sectionId)
      .collection("teachers")
      .doc(teacherId);

    const teacherDoc = await teacherRef.get();

    if (!teacherDoc.exists) {
      return res.status(404).json({ error: "Teacher not found" });
    }

    // Hash new password
    let hashedPassword;
    try {
      hashedPassword = await bcrypt.hash(newPassword, 10);
    } catch (hashErr) {
      console.error("❌ Error hashing password:", hashErr.stack || hashErr);
      return res.status(500).json({ error: "Failed to hash password" });
    }

    // Update password in Firestore
    try {
      await teacherRef.update({
        password: hashedPassword,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (updateErr) {
      console.error(
        "❌ Error updating teacher password:",
        updateErr.stack || updateErr
      );
      return res.status(500).json({ error: "Failed to update password" });
    }

    // Delete OTP after successful reset
    await db.collection("password_resets").doc(email).delete();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error(
      "❌ Password reset verification error:",
      error.stack || error
    );
    return res
      .status(500)
      .json({ success: false, error: "Internal server error" });
  }
};
