const Class = require('../models/Class');

const sameSchool = (user, schoolId) =>
    Boolean(user?.schoolId && schoolId) && String(user.schoolId) === String(schoolId);

const requireSchool = (getSchoolId) => (req, res, next) => {
    if (!sameSchool(req.user, getSchoolId(req))) {
        return res.status(403).json({ message: 'Not authorized for this school' });
    }
    next();
};

const requireClassInSchool = async (req, res, next) => {
    try {
        const classObj = await Class.findById(req.params.classId).select('schoolId');
        if (!classObj) return res.status(404).json({ message: 'Class not found' });
        if (!sameSchool(req.user, classObj.schoolId)) {
            return res.status(403).json({ message: 'Not authorized for this class' });
        }
        next();
    } catch (err) {
        console.error('Class access check failed:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { sameSchool, requireSchool, requireClassInSchool };
