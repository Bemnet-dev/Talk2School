// routes/schoolRoutes.js
const express = require("express");
const router = express.Router();
const { db } = require("../utils/firebaseAdmin"); // import firebase admin

// GET all schools
router.get("/schools", async (req, res) => {
  try {
    const snapshot = await db.collection("schools").get();
    const schools = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.status(200).json({ schools });
  } catch (err) {
    console.error("Error fetching schools:", err);
    res.status(500).json({ error: "Failed to fetch schools" });
  }
});

module.exports = router;
