const express = require('express');

const { getAuditLogs } = require('../controllers/auditLogController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, authorize('admin'), getAuditLogs);

module.exports = router;
