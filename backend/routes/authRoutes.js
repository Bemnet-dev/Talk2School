const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const verifyToken = require("../middleware/verifyToken");
const {
  parentSignUp,
  getSchoolClasses,
  parentLogin,
} = require("../controllers/ParentAuthController");
const ParentAuthController = require("../controllers/ParentAuthController"); // <
const {
  teacherSignUp,
  getClassesFromSchool,
  teacherLogin,
  requestPasswordReset,
  verifyResetOtp,
} = require("../controllers/TeacherAuthController");

const {
  requestSchoolPasswordReset,
  verifySchoolResetOtp,
} = require("../controllers/SchoolAuthController");

const router = express.Router();

router.post("/register", register);

router.post("/teacher/signup", teacherSignUp);
router.post("/teacher/login", teacherLogin);
router.post("/teacher/request-reset", requestPasswordReset);
router.post("/teacher/verify-reset", verifyResetOtp);
router.get("/me", verifyToken, getMe);
router.post("/parent/signup", parentSignUp);
router.get("/schools/classes/:schoolKey", getSchoolClasses);
router.get("/schools/classes/:schoolKey", getClassesFromSchool);

router.post("/parent/login", parentLogin);

// Parent password reset
router.post(
  "/parent/request-reset",
  ParentAuthController.requestParentPasswordReset
);
router.post("/parent/verify-reset", ParentAuthController.verifyParentResetOtp);

router.post("/school/request-reset", requestSchoolPasswordReset);
router.post("/school/verify-reset", verifySchoolResetOtp);

module.exports = router;
