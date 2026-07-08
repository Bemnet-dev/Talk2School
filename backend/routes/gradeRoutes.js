const express = require("express");
const router = express.Router();
const gradesController = require("../controllers/gradeController");

router.post("/grades", gradesController.submitGrades); // Create or upsert
router.get("/grades/semester", gradesController.getGradesBySemester); // GET grade with semester
router.get("/grades/:student_id", gradesController.getGrades); // Get all grades for a student
router.put("/grades/:id", gradesController.updateGradeById); // Update by grade ID
router.delete("/grades/:id", gradesController.deleteGradeById); // Delete by grade ID
router.get("/grades/section", gradesController.getGradesBySection);
router.post("/grades/seen", gradesController.markGradeAsSeen);

module.exports = router;
