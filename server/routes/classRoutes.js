const express = require('express');

const { createClass, getClassById, getClasses, updateClass } = require('../controllers/classController');
const { authorize, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.route('/').post(createClass).get(getClasses);
router.route('/:id').get(getClassById).put(updateClass);

module.exports = router;
