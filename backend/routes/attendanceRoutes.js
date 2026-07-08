const express = require("express");
const router = express.Router();
const attendanceController = require("../controllers/attendanceController");

// POST /api/attendance/save
router.post("/save", attendanceController.saveAttendance);

// GET /api/attendance?classId=...&date=...
router.get("/", attendanceController.getAttendance);

// PUT /api/attendance/update
router.put("/update", attendanceController.updateAttendance);

// DELETE /api/attendance/delete
router.delete("/delete", attendanceController.deleteAttendance);

module.exports = router;
