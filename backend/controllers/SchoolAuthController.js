const admin = require("firebase-admin");
const { db, transporter } = require("../utils/firebaseAdmin");
const bcrypt = require("bcryptjs");

// Request password reset OTP for school owner
exports.requestSchoolPasswordReset = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    // Find school by email in "schools" collection
    const schoolSnap = await db
      .collection("schools")
      .where("email", "==", email)
      .limit(1)
      .get();

    if (schoolSnap.empty) {
      return res.status(404).json({ error: "School owner email not found" });
    }

    const schoolDoc = schoolSnap.docs[0];
    const schoolId = schoolDoc.id;

    // Generate 6-digit OTP & expiry
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

    // Store OTP and expiry in Firestore under "school_password_resets"
    await db.collection("school_password_resets").doc(email).set({
      otp,
      expiresAt,
      schoolId,
    });

    // Send email with OTP
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Your Password Reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>Hello ${schoolDoc.data().schoolName || "School Owner"},</p>
          <p>We received a request to reset your password. Your OTP is:</p>
          <div style="font-size: 24px; font-weight: bold; margin: 20px 0;">${otp}</div>
          <p>This OTP expires in 5 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Thank you,<br>The School Team</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ success: true, message: "OTP sent to your email" });
  } catch (error) {
    console.error("School password reset request error:", error);
    res.status(500).json({ error: "Failed to process password reset request" });
  }
};

// Verify OTP and reset school owner password
exports.verifySchoolResetOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long" });
  }

  try {
    // Get OTP doc
    const resetDoc = await db
      .collection("school_password_resets")
      .doc(email)
      .get();
    if (!resetDoc.exists) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    const { otp: storedOtp, expiresAt, schoolId } = resetDoc.data();

    if (otp !== storedOtp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (Date.now() > expiresAt) {
      await db.collection("school_password_resets").doc(email).delete();
      return res.status(400).json({ error: "OTP has expired" });
    }

    console.log(`OTP valid for schoolId: ${schoolId}`);

    // Get school doc to find Firebase UID
    const schoolDoc = await db.collection("schools").doc(schoolId).get();
    if (!schoolDoc.exists) {
      return res.status(404).json({ error: "School not found" });
    }
    const schoolData = schoolDoc.data();
    const firebaseUid = schoolData.uid;

    console.log(`Firebase UID for school: ${firebaseUid}`);

    if (!firebaseUid) {
      return res.status(400).json({ error: "Firebase UID missing for school" });
    }

    // Update password in Firebase Auth first
    try {
      await admin.auth().updateUser(firebaseUid, { password: newPassword });
      console.log("Firebase Auth password updated successfully");
    } catch (err) {
      console.error("Failed to update Firebase Auth password:", err);
      return res
        .status(500)
        .json({ error: "Failed to update Firebase Auth password" });
    }

    // Update password in Firestore schools collection (hashed)
    try {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await db.collection("schools").doc(schoolId).update({
        password: hashedPassword,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log("Firestore password updated successfully");
    } catch (err) {
      console.error("Failed to update Firestore password:", err);
      return res
        .status(500)
        .json({ error: "Failed to update Firestore password" });
    }

    // Delete OTP doc after success
    await db.collection("school_password_resets").doc(email).delete();

    res
      .status(200)
      .json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    console.error("School password reset verification error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
