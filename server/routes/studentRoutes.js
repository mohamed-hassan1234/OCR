const express = require('express');

const { createStudent, getStudentById, getStudents, updateStudent } = require('../controllers/studentController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.route('/').post(createStudent).get(getStudents);
router.route('/:id').get(getStudentById).put(updateStudent);

module.exports = router;
