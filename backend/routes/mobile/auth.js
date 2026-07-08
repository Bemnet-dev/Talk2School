const express = require("express");
const router = express.Router();
const { parentSignUp } = require("../../controllers/ParentAuthController");
const { teacherSignUp } = require("../../controllers/TeacherAuthController");

router.post("/parent/signup", parentSignUp);
router.post("/teacher/signup", teacherSignUp);

module.exports = router;
