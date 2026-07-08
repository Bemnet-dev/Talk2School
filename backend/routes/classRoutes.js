const express = require("express");
const router = express.Router();
const admin = require("firebase-admin");
const classController = require("../controllers/classController");
const {
  createDefaultClassesForUserId,
} = require("../controllers/classController");

// POST /api/create-default-classes
router.post("/create-default-classes", async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  try {
    await createDefaultClassesForUserId(userId);
    res.status(200).json({ message: "Default classes created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE route updated to match the full path you are calling from frontend
router.delete(
  "/schools/:schoolId/classes/:classId/sections/:sectionId",
  async (req, res) => {
    try {
      await classController.deleteSection(req, res);
    } catch (err) {
      console.error("Error deleting section:", err);
      res.status(500).json({
        error: "Failed to delete section",
        details: err.message,
      });
    }
  }
);

module.exports = router;
