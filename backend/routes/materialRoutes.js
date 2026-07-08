const express = require("express");
const router = express.Router();
const materialsController = require("../controllers/materialsController");

// POST /api/materials/upload
router.post(
  "/upload",
  materialsController.uploadMiddleware,
  materialsController.uploadFile
);

// GET /api/materials/:classId
router.get("/:classId", materialsController.getFilesByClass);

// DELETE /api/materials/:classId/:filename
router.delete("/:classId/:filename", materialsController.deleteFile);

module.exports = router;
