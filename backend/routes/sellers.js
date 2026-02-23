const express = require('express');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const { getSellers, getAdminSellers, updateSeller, getSeller, updateMySite } = require('../controllers/sellers');

const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');

router.route('/').get(getSellers);
router.route('/admin').get(protect, authorize('SuperAdmin'), getAdminSellers);
router.route('/:id').get(getSeller).put(protect, authorize('SuperAdmin'), updateSeller);

router.route('/:id/site').put(
    protect,
    authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'),
    upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'heroImage', maxCount: 1 }]),
    updateMySite
);

module.exports = router;
