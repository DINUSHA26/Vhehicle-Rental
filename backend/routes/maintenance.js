const express = require('express');
const { getSellerMaintenance } = require('../controllers/maintenance');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router({ mergeParams: true });

router.use(protect);
router.use(authorize('SellerOwner', 'SuperAdmin'));

router.route('/').get(getSellerMaintenance);

module.exports = router;
