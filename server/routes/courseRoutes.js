const express = require('express');

const { createCourse, getCourseById, getCourses, updateCourse } = require('../controllers/courseController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.route('/').post(createCourse).get(getCourses);
router.route('/:id').get(getCourseById).put(updateCourse);

module.exports = router;
