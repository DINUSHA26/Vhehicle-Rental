const express = require('express');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const {
    createBooking,
    getBookings,
    getBooking,
    updateBooking
} = require('../controllers/bookings');

// Note: mergeParams lets us read `vehicleId` passed from the vehicles router
const router = express.Router({ mergeParams: true });
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);

router
    .route('/')
    .get(getBookings)
    .post(
        authorize('Customer', 'SellerOwner', 'SellerStaff', 'SuperAdmin'),
        upload.fields([{ name: 'idDocument', maxCount: 1 }, { name: 'slipImage', maxCount: 1 }]),
        createBooking
    );

router
    .route('/:id')
    .get(getBooking)
    .put(authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'), updateBooking);

module.exports = router;
