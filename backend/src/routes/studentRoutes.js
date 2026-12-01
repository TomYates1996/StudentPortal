const express = require("express");
const router = express.Router();
const { createStudent, getStudentsBySchool } = require("../controllers/studentController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { requireSchool } = require("../middleware/schoolAccess");

// Create new student 
router.post("/create", authMiddleware, createStudent);

// Get all students in school
router.get("/school/:schoolId", authMiddleware, roleMiddleware(["schoolAdmin", "educator"]), requireSchool(req => req.params.schoolId), getStudentsBySchool);

module.exports = router;