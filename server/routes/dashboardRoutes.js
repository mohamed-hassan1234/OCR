const express = require('express');

const { getAdminSummary, getStudentSummary } = require('../controllers/dashboardController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/admin', protect, authorize('admin'), getAdminSummary);
router.get('/student', protect, authorize('student'), getStudentSummary);

module.exports = router;
