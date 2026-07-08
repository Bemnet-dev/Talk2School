const { db, admin } = require("../utils/firebaseAdmin");

// Store FCM device token for a teacher
exports.storeDeviceToken = async (req, res) => {
  const { teacherId, token } = req.body;
  if (!teacherId || !token) {
    return res.status(400).json({ error: "teacherId and token are required" });
  }
  try {
    const tokenRef = db
      .collection("users")
      .doc(teacherId)
      .collection("deviceTokens")
      .doc(token);
    await tokenRef.set({
      token,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.status(200).json({ message: "Token stored successfully" });
  } catch (err) {
    console.error("Error storing device token:", err);
    res.status(500).json({ error: "Failed to store token" });
  }
};
