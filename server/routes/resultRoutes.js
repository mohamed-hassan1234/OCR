const express = require('express');

const { getMyResults, getResultById, getResults } = require('../controllers/resultController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, authorize('admin'), getResults);
router.get('/my-results', protect, authorize('student'), getMyResults);
router.get('/:id', protect, getResultById);

module.exports = router;
