const express = require('express');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const {
    getVehicles,
    getVehicle,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    restoreVehicle,
} = require('../controllers/vehicles');

const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');

const bookingRouter = require('./bookings');

router.use('/:vehicleId/bookings', bookingRouter);

const { addMaintenance, getMaintenanceForVehicle } = require('../controllers/maintenance');

router.route('/:vehicleId/maintenance')
    .post(protect, authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'), addMaintenance)
    .get(protect, authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'), getMaintenanceForVehicle);

router
    .route('/')
    .get(getVehicles)
    .post(protect, authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'), upload.array('images', 6), createVehicle);

router
    .route('/:id')
    .get(getVehicle)
    .put(protect, authorize('SellerOwner', 'SellerStaff', 'SuperAdmin'), upload.array('images', 6), updateVehicle)
    .delete(protect, authorize('SellerOwner', 'SuperAdmin'), deleteVehicle);

router
    .route('/:id/restore')
    .put(protect, authorize('SellerOwner', 'SuperAdmin'), restoreVehicle);

module.exports = router;
