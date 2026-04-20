const express = require('express');

const { getCurrentUser, loginAdmin, loginStudent } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/student/login', loginStudent);
router.post('/admin/login', loginAdmin);
router.get('/me', protect, getCurrentUser);

module.exports = router;
