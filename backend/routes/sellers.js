const express = require('express');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const { getSellers, getAdminSellers, updateSeller, getSeller, updateMySite } = require('../controllers/sellers');
const { getCustomers, getCustomerProfile, updateCustomerInsight } = require('../controllers/sellerCustomers');

const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');

router.route('/').get(getSellers);
router.route('/admin').get(protect, authorize('SuperAdmin'), getAdminSellers);

// Customer insights for sellers
router.route('/my-customers').get(protect, authorize('SellerOwner', 'SellerStaff'), getCustomers);
router.route('/my-customers/:id').get(protect, authorize('SellerOwner', 'SellerStaff'), getCustomerProfile);
router.route('/my-customers/:id/insight').put(protect, authorize('SellerOwner', 'SellerStaff'), updateCustomerInsight);
router.route('/:id').get(getSeller).put(protect, authorize('SuperAdmin'), updateSeller);

router.route('/:id/site').put(
    protect,
    authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'),
    upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'heroImage', maxCount: 1 }]),
    updateMySite
);

module.exports = router;
