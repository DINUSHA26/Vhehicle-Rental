const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middlewares/async');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { uploadFromBuffer } = require('../utils/cloudinary');

// @desc      Create new booking
// @route     POST /api/vehicles/:vehicleId/bookings
// @access    Private
exports.createBooking = asyncHandler(async (req, res, next) => {
    req.body.vehicleId = req.params.vehicleId;
    req.body.customerId = req.user.id;

    const vehicle = await Vehicle.findById(req.params.vehicleId);
    if (!vehicle) {
        return next(new ErrorResponse('Vehicle not found', 404));
    }

    req.body.sellerId = vehicle.sellerId;

    // Strict Backend Overlap Protection against direct API bypasses
    const reqStart = new Date(req.body.startDate);
    const reqEnd = new Date(req.body.endDate);

    // 1. Verify against active Bookings
    const overlappingBooking = await Booking.findOne({
        vehicleId: req.params.vehicleId,
        status: { $in: ['Pending', 'Confirmed', 'In-Process'] },
        $or: [
            { startDate: { $lte: reqEnd }, endDate: { $gte: reqStart } }
        ]
    });

    if (overlappingBooking) {
        return next(new ErrorResponse('This vehicle is already reserved for a conflicting timeline.', 400));
    }

    // 2. Verify against Maintenance Matrix schedule
    const Maintenance = require('../models/Maintenance');
    const overlappingMaintenance = await Maintenance.findOne({
        vehicleId: req.params.vehicleId,
        type: { $in: ['Service', 'Repair'] },
        startDate: { $lte: reqEnd },
        endDate: { $gte: reqStart }
    });

    if (overlappingMaintenance) {
        return next(new ErrorResponse('This vehicle is scheduled for maintenance during the selected dates.', 400));
    }

    if (req.files && req.files.idDocument) {
        req.body.idDocument = await uploadFromBuffer(req.files.idDocument[0].buffer);
    }
    if (req.files && req.files.slipImage) {
        req.body.slipImage = await uploadFromBuffer(req.files.slipImage[0].buffer);
    }

    req.body.status = 'Pending';
    req.body.paymentDetails = {
        bookingCharge: Number(req.body.bookingCharge) || 0,
        balanceDue: Number(req.body.balanceDue) || 0
    };

    const booking = await Booking.create(req.body);

    res.status(201).json({
        success: true,
        data: booking
    });
});

// @desc      Get bookings
// @route     GET /api/bookings
// @access    Private
exports.getBookings = asyncHandler(async (req, res, next) => {
    let query;

    if (req.user.role === 'SellerOwner' || req.user.role === 'SellerStaff') {
        query = Booking.find({ sellerId: req.user.sellerId });
    } else if (req.user.role === 'Customer') {
        query = Booking.find({ customerId: req.user.id });
    } else {
        query = Booking.find();
    }

    const bookings = await query.populate({
        path: 'vehicleId',
        select: 'name plateNumber category brand model year'
    }).populate({
        path: 'customerId',
        select: 'name email'
    }).sort('-createdAt');

    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });
});

// @desc      Get single booking
// @route     GET /api/bookings/:id
// @access    Private
exports.getBooking = asyncHandler(async (req, res, next) => {
    const booking = await Booking.findById(req.params.id)
        .populate('vehicleId')
        .populate('customerId')
        .populate('sellerId');

    if (!booking) {
        return next(new ErrorResponse(`No booking found`, 404));
    }

    res.status(200).json({
        success: true,
        data: booking
    });
});

// @desc      Update booking (Status triggers like In-Process & Completed)
// @route     PUT /api/bookings/:id
// @access    Private
exports.updateBooking = asyncHandler(async (req, res, next) => {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
        return next(new ErrorResponse(`No booking found`, 404));
    }

    if (booking.sellerId.toString() !== req.user.sellerId?.toString() && req.user.role !== 'SuperAdmin') {
        return next(new ErrorResponse(`Not authorized`, 401));
    }

    const { status, pickUpMileage, returnMileage, extraMileageFine, damageFine, lateReturnFine } = req.body;

    let updateData = { ...req.body };

    if (status === 'Completed') {
        updateData['odometer.returnMileage'] = returnMileage || booking.odometer?.returnMileage || 0;
        updateData.calculatedFines = {
            extraMileageFine: extraMileageFine || 0,
            damageFine: damageFine || 0,
            lateReturnFine: lateReturnFine || 0
        };

        const totalFine = Number(extraMileageFine || 0) + Number(damageFine || 0) + Number(lateReturnFine || 0);
        updateData.finalPrice = (booking.paymentDetails?.bookingCharge || 0) + (booking.paymentDetails?.balanceDue || 0) + totalFine;
    } else if (status === 'In-Process' && pickUpMileage) {
        updateData['odometer.pickupMileage'] = pickUpMileage;
    }

    booking = await Booking.findByIdAndUpdate(req.params.id, { $set: updateData }, {
        new: true,
        runValidators: true
    }).populate('vehicleId');

    // Mapped Vehicle Real-Time Sync Logic
    if (status === 'Confirmed') {
        await Vehicle.findByIdAndUpdate(booking.vehicleId._id, { status: 'Booked' });
    } else if (status === 'In-Process') {
        await Vehicle.findByIdAndUpdate(booking.vehicleId._id, { status: 'Processing' });
    } else if (status === 'Completed' || status === 'Cancelled') {
        const otherBooking = await Booking.findOne({
            vehicleId: booking.vehicleId._id,
            _id: { $ne: booking._id },
            status: { $in: ['Confirmed', 'In-Process'] }
        });

        if (otherBooking) {
            await Vehicle.findByIdAndUpdate(booking.vehicleId._id, { status: otherBooking.status === 'In-Process' ? 'Processing' : 'Booked' });
        } else {
            await Vehicle.findByIdAndUpdate(booking.vehicleId._id, { status: 'Available' });
        }
    }

    res.status(200).json({
        success: true,
        data: booking
    });
});
