const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middlewares/async');
const Vehicle = require('../models/Vehicle');
const Seller = require('../models/Seller');
const { uploadFromBuffer } = require('../utils/cloudinary');

// @desc      Get all vehicles
// @route     GET /api/vehicles
// @access    Public
exports.getVehicles = asyncHandler(async (req, res, next) => {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Check if the request explicitly asks to include unlisted items (e.g. from seller dashboard)
    const includeUnlisted = reqQuery.include_unlisted === 'true';
    delete reqQuery.include_unlisted;

    // Fields to exclude from normal matching
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach((param) => delete reqQuery[param]);

    // Create query string for advanced filtering (gt, gte, etc)
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(
        /\b(gt|gte|lt|lte|in)\b/g,
        (match) => `$${match}`
    );

    // Default query parsing
    const parsedQuery = JSON.parse(queryStr);

    // Graceful Decommissioning: Default to hiding unlisted vehicles from the public
    if (!includeUnlisted) {
        parsedQuery.is_listed = { $ne: false };
    }

    query = Vehicle.find(parsedQuery).populate({
        path: 'sellerId',
        select: 'shopName location contact storefrontTheme' // So customers can easily see which shop holds it
    });

    // Execute query
    let vehicles = await query;

    // Check for advanced dashboard flags like upcoming bookings overlap
    const Booking = require('../models/Booking');
    const upcomingBookings = await Booking.find({
        status: { $in: ['Pending', 'Confirmed'] }
    });

    // Map into raw objects so we can append custom data without mongoose schema restrictions
    vehicles = vehicles.map(v => {
        const vehicleObj = v.toObject ? v.toObject() : v;
        const matchingBookings = upcomingBookings.filter(b => b.vehicleId.toString() === vehicleObj._id.toString());
        vehicleObj.hasUpcomingBookings = matchingBookings.length > 0;
        return vehicleObj;
    });

    res.status(200).json({
        success: true,
        count: vehicles.length,
        data: vehicles,
    });
});

// @desc      Get single vehicle
// @route     GET /api/vehicles/:id
// @access    Public
exports.getVehicle = asyncHandler(async (req, res, next) => {
    const vehicle = await Vehicle.findById(req.params.id).populate({
        path: 'sellerId',
        select: 'shopName location contact policies storefrontTheme'
    });

    if (!vehicle) {
        return next(
            new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404)
        );
    }

    const Booking = require('../models/Booking');
    const Maintenance = require('../models/Maintenance');

    const activeBookings = await Booking.find({
        vehicleId: req.params.id,
        status: { $in: ['Pending', 'Confirmed', 'In-Process'] }
    }).select('startDate endDate');

    const activeMaintenance = await Maintenance.find({
        vehicleId: req.params.id,
        type: { $in: ['Service', 'Repair'] },
        startDate: { $exists: true, $ne: null },
        endDate: { $exists: true, $ne: null }
    }).select('startDate endDate type');

    res.status(200).json({
        success: true,
        data: {
            ...vehicle._doc,
            activeBookings: [...activeBookings, ...activeMaintenance]
        },
    });
});

// @desc      Create new vehicle
// @route     POST /api/vehicles
// @access    Private (Seller/Admin only)
exports.createVehicle = asyncHandler(async (req, res, next) => {
    // Add seller to req.body based on logged-in user's shop assignment
    req.body.sellerId = req.user.sellerId;

    if (req.files && req.files.length > 0) {
        try {
            const imageUploadPromises = req.files.map((file) => uploadFromBuffer(file.buffer));
            const uploadedUrls = await Promise.all(imageUploadPromises);
            req.body.images = uploadedUrls;
        } catch (err) {
            return next(new ErrorResponse('Image upload failed', 500));
        }
    }

    const vehicle = await Vehicle.create(req.body);

    res.status(201).json({
        success: true,
        data: vehicle,
    });
});

// @desc      Update vehicle
// @route     PUT /api/vehicles/:id
// @access    Private
exports.updateVehicle = asyncHandler(async (req, res, next) => {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
        return next(
            new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404)
        );
    }

    // Make sure user is vehicle owner
    if (vehicle.sellerId.toString() !== req.user.sellerId.toString() && req.user.role !== 'SuperAdmin') {
        return next(
            new ErrorResponse(
                `User ${req.user.id} is not authorized to update this vehicle`,
                401
            )
        );
    }

    // Check for Active Bookings to prevent changing critical details mid-reservation
    const Booking = require('../models/Booking');
    const activeBookings = await Booking.find({
        vehicleId: req.params.id,
        status: { $in: ['Pending', 'Confirmed', 'In-Process'] }
    });

    if (activeBookings.length > 0) {
        return next(new ErrorResponse('Cannot edit vehicle details while there are active or confirmed bookings connected to it.', 400));
    }

    if (req.files && req.files.length > 0) {
        try {
            const imageUploadPromises = req.files.map((file) => uploadFromBuffer(file.buffer));
            const uploadedUrls = await Promise.all(imageUploadPromises);
            req.body.images = uploadedUrls;
        } catch (err) {
            return next(new ErrorResponse('Image upload failed', 500));
        }
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        success: true,
        data: vehicle,
    });
});

// @desc      Delete vehicle
// @route     DELETE /api/vehicles/:id
// @access    Private
exports.deleteVehicle = asyncHandler(async (req, res, next) => {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
        return next(
            new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404)
        );
    }

    // Make sure user is vehicle owner
    if (vehicle.sellerId.toString() !== req.user.sellerId.toString() && req.user.role !== 'SuperAdmin') {
        return next(
            new ErrorResponse(
                `User ${req.user.id} is not authorized to delete this vehicle`,
                401
            )
        );
    }

    // Graceful Decommissioning (Soft Delete)
    const Booking = require('../models/Booking');
    const activeBookings = await Booking.find({
        vehicleId: req.params.id,
        status: { $in: ['Pending', 'Confirmed', 'In-Process'] }
    });

    if (activeBookings.length > 0) {
        vehicle.is_listed = false;
        await vehicle.save();
        return res.status(200).json({
            success: true,
            message: 'Vehicle gracefully removed from public listings, but kept active for existing bookings.',
            data: {}
        });
    }

    vehicle.is_listed = false;
    vehicle.status = 'Archived';
    await vehicle.save();

    res.status(200).json({
        success: true,
        message: 'Vehicle archived successfully.',
        data: {},
    });
});

// @desc      Restore an archived vehicle
// @route     PUT /api/vehicles/:id/restore
// @access    Private
exports.restoreVehicle = asyncHandler(async (req, res, next) => {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
        return next(
            new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404)
        );
    }

    // Make sure user is vehicle owner
    if (vehicle.sellerId.toString() !== req.user.sellerId.toString() && req.user.role !== 'SuperAdmin') {
        return next(
            new ErrorResponse(
                `User ${req.user.id} is not authorized to restore this vehicle`,
                401
            )
        );
    }

    vehicle.is_listed = true;
    if (vehicle.status === 'Archived') {
        vehicle.status = 'Available';
    }
    await vehicle.save();

    res.status(200).json({
        success: true,
        message: 'Vehicle restored successfully.',
        data: vehicle,
    });
});
