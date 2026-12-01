const express = require("express");
const router = express.Router();
const classController = require("../controllers/classController");
const Class = require('../models/Class');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { requireSchool, requireClassInSchool } = require('../middleware/schoolAccess');

const staff = roleMiddleware(['schoolAdmin', 'educator']);

router.use(authMiddleware);

// Create class
router.post("/create", staff, requireSchool(req => req.body.schoolId), classController.createClass);

// Add student to class
router.post("/:classId/add-students", staff, requireClassInSchool, classController.addStudentsToClass);

// Remove student from class
router.post("/:classId/remove-student", staff, requireClassInSchool, classController.removeStudentFromClass);

// Get all classes in a school
router.get("/school/:schoolId", staff, requireSchool(req => req.params.schoolId), classController.getClassesBySchool);

// Assign courses to a class
router.post("/:classId/assign-course", staff, requireClassInSchool, async (req, res) => {
    const { classId } = req.params;
    const { courseIds } = req.body;
    const ids = Array.isArray(courseIds) ? courseIds : [courseIds];
    

    try {
        const updatedClass = await Class.findByIdAndUpdate(
            classId,
            { $addToSet: { courses: { $each: ids } } },
            { new: true }
        ).populate("courses")
        .populate("studentIds", "name email")
        .populate("educatorId", "name email");

        res.json({ message: "Courses assigned to class", class: updatedClass });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to assign courses" });
    }
});

// Remove courses from a class
router.post("/:classId/remove-course", staff, requireClassInSchool, async (req, res) => {
    const { classId } = req.params;
    const { courseIds } = req.body; 

    try {
        const ids = Array.isArray(courseIds) ? courseIds : [courseIds];

        const updatedClass = await Class.findByIdAndUpdate(
            classId,
            { $pull: { courses: { $in: ids } } }, 
            { new: true }
        ).populate("courses")
        .populate("studentIds", "name email")
        .populate("educatorId", "name email");

        res.json({ message: "Courses removed from class", class: updatedClass });
    } catch (err) {
        console.error("Failed to remove course:", err);
        res.status(500).json({ message: "Failed to remove courses" });
    }
});

router.get("/:studentId/", classController.getClassesForStudent);

module.exports = router;