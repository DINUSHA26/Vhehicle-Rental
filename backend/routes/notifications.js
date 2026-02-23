const express = require('express');
const { getNotifications, markAsRead, clearNotifications } = require('../controllers/notifications');

const router = express.Router();
const { protect } = require('../middlewares/auth');

router.use(protect); // Ensure user is logged in

router.route('/').get(getNotifications);
router.route('/:id/read').put(markAsRead);
router.route('/clear').delete(clearNotifications); // Clean up if needed

module.exports = router;
