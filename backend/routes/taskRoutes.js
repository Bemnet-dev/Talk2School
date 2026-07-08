const express = require("express");
const router = express.Router();
const tasksController = require("../controllers/tasksController");

// POST /api/tasks/upload
router.post(
  "/upload",
  tasksController.uploadMiddleware,
  tasksController.uploadFile
);

// GET /api/tasks/:classId/:sectionId
router.get("/:classId/:sectionId", tasksController.getFilesByClassAndSection);

// DELETE /api/tasks/:classId/:sectionId/:filename
router.delete("/:classId/:sectionId/:filename", tasksController.deleteFile);

module.exports = router;
