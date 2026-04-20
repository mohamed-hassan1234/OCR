const express = require('express');

const { scanExamEntry } = require('../controllers/examEntryController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/scan', protect, authorize('admin'), scanExamEntry);

module.exports = router;
