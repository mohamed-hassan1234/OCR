const express = require('express');

const { createExam, getExamById, getExams, updateExam } = require('../controllers/examController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.route('/').post(createExam).get(getExams);
router.route('/:id').get(getExamById).put(updateExam);

module.exports = router;
