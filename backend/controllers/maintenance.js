const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middlewares/async');
const Maintenance = require('../models/Maintenance');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

// @desc    Add maintenance record
// @route   POST /api/vehicles/:vehicleId/maintenance
// @access  Private (Seller/Admin)
exports.addMaintenance = asyncHandler(async (req, res, next) => {
    req.body.vehicleId = req.params.vehicleId;
    req.body.sellerId = req.user.sellerId; // assumes protect middleware population

    const vehicle = await Vehicle.findById(req.params.vehicleId);

    if (!vehicle) {
        return next(new ErrorResponse('Vehicle not found', 404));
    }

    // Authorization Check
    if (vehicle.sellerId.toString() !== req.user.sellerId.toString() && req.user.role !== 'SuperAdmin') {
        return next(new ErrorResponse('Not authorized to access this vehicle', 401));
    }

    const { type, cost, newExpiryDate, newNextServiceMileage, startDate, endDate, notes } = req.body;

    // 1. REAL-TIME CONFLICT CHECK
    if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        const overlappingBookings = await Booking.find({
            vehicleId: vehicle._id,
            status: { $in: ['Confirmed', 'In-Process'] },
            $or: [
                { startDate: { $lte: end }, endDate: { $gte: start } }
            ]
        });

        if (overlappingBookings.length > 0) {
            return next(new ErrorResponse('Cannot schedule maintenance: A customer booking already exists for these dates.', 400));
        }
    }

    // 2. Create the ledger entry
    const maintenance = await Maintenance.create({
        vehicleId: vehicle._id,
        sellerId: req.user.sellerId,
        type,
        cost,
        newExpiryDate,
        newNextServiceMileage,
        startDate,
        endDate,
        notes
    });

    // Auto-Sync Vehicle Master Record based on ledger type
    let vehicleUpdateData = {};
    if (type === 'Insurance' && newExpiryDate) {
        vehicleUpdateData.insuranceExpiryDate = newExpiryDate;
    } else if (type === 'License' && newExpiryDate) {
        vehicleUpdateData.licenseExpiryDate = newExpiryDate;
    } else if (type === 'Service' && newNextServiceMileage) {
        vehicleUpdateData.nextServiceMileage = newNextServiceMileage;
    }

    // Toggle real-time "Maintenance" state globally if downtime block intersects today's node.
    if ((type === 'Service' || type === 'Repair') && startDate && endDate) {
        const today = new Date();
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (today >= start && today <= end) {
            vehicleUpdateData.status = 'Maintenance';
        }
    }

    if (Object.keys(vehicleUpdateData).length > 0) {
        await Vehicle.findByIdAndUpdate(vehicle._id, vehicleUpdateData, {
            new: true,
            runValidators: true
        });
    }

    res.status(201).json({
        success: true,
        data: maintenance
    });
});

// @desc    Get maintenance records for a vehicle
// @route   GET /api/vehicles/:vehicleId/maintenance
// @access  Private (Seller/Admin)
exports.getMaintenanceForVehicle = asyncHandler(async (req, res, next) => {
    const maintenance = await Maintenance.find({ vehicleId: req.params.vehicleId }).sort('-createdAt');

    res.status(200).json({
        success: true,
        count: maintenance.length,
        data: maintenance
    });
});

// @desc    Get all maintenance records for a seller
// @route   GET /api/maintenance
// @access  Private (SellerOwner)
exports.getSellerMaintenance = asyncHandler(async (req, res, next) => {
    const records = await Maintenance.find({ sellerId: req.user.sellerId }).populate('vehicleId', 'name plateNumber').sort('-createdAt');

    res.status(200).json({
        success: true,
        count: records.length,
        data: records
    });
});
