// const admin = require("../config/firebase");

// const register = async (req, res) => {
//   const { email, password } = req.body;
//   try {
//     const user = await admin.auth().createUser({ email, password });
//     res.status(201).json({ message: "User registered", uid: user.uid });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

const admin = require("../config/firebase");
const { createDefaultClassesForUserId } = require("./classController");

const getMe = async (req, res) => {
  try {
    const uid = req.user.uid;

    const doc = await admin.firestore().collection("users").doc(uid).get();
    if (!doc.exists) {
      return res.status(404).json({ error: "User profile not found" });
    }

    return res.status(200).json({
      uid,
      ...doc.data(),
    });
  } catch (error) {
    console.error("GetMe error:", error);
    res.status(500).json({ error: "Failed to retrieve user profile" });
  }
};

const register = async (req, res) => {
  const { schoolName, email, phoneNumber, password, description } = req.body;

  // Basic validation
  if (!schoolName || !email || !phoneNumber || !password || !description) {
    return res.status(400).json({ error: "All fields are required." });
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email format." });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long." });
  }

  if (!/^\d{10,15}$/.test(phoneNumber)) {
    return res.status(400).json({ error: "Invalid phone number format." });
  }

  try {
    // 1. Create user in Firebase Authentication
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: schoolName,
      phoneNumber: `${phoneNumber}`, // Ensure E.164 format with +251... or similar
    });

    // 2. Save additional details in Firestore
    const userProfile = {
      uid: userRecord.uid,
      schoolName,
      email,
      phoneNumber,
      description,
      authProvider: "local",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await admin
      .firestore()
      .collection("users")
      .doc(userRecord.uid)
      .set(userProfile);

    // 3. Create default classes and sections
    await createDefaultClassesForUserId(userRecord.uid);

    return res.status(201).json({
      message: "User registered successfully.",
      uid: userRecord.uid,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(400).json({ error: error.message });
  }
};

const login = async (req, res) => {
  res.status(501).json({
    message:
      "Client-side Firebase login expected. Use client SDK to login and send token to backend.",
  });
};

module.exports = { register, login, getMe };
