const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middlewares/async');
const Booking = require('../models/Booking');
const User = require('../models/User');
const CustomerInsight = require('../models/CustomerInsight');

// @desc      Get all customers for the logged-in seller
// @route     GET /api/sellers/my-customers
// @access    Private (Seller)
exports.getCustomers = asyncHandler(async (req, res, next) => {
    const sellerId = req.user.sellerId;

    // Find all bookings for this seller to get distinct customers
    const bookings = await Booking.find({ sellerId, customerId: { $ne: null } })
        .populate('customerId', 'name phone email nic address');

    // Aggregate data
    const customerMap = {};
    for (let b of bookings) {
        if (!b.customerId) continue;
        const cIdStr = b.customerId._id.toString();
        if (!customerMap[cIdStr]) {
            customerMap[cIdStr] = {
                id: cIdStr,
                name: b.customerId.name,
                phone: b.customerId.phone,
                email: b.customerId.email,
                nic: b.customerId.nic || 'Not Provided',
                address: b.customerId.address || 'Not Provided',
                totalBookings: 0,
                // defaults that might be overwritten by insight
                status: 'Neutral',
                remark: '',
                rating: 5
            };
        }
        customerMap[cIdStr].totalBookings += 1;
    }

    // Get insights for these customers
    const customerIds = Object.keys(customerMap);
    const insights = await CustomerInsight.find({
        sellerId,
        customerId: { $in: customerIds }
    });

    for (let ins of insights) {
        const cIdStr = ins.customerId.toString();
        if (customerMap[cIdStr]) {
            customerMap[cIdStr].status = ins.status;
            customerMap[cIdStr].remark = ins.remark;
            customerMap[cIdStr].rating = ins.rating;
        }
    }

    res.status(200).json({
        success: true,
        data: Object.values(customerMap)
    });
});

// @desc      Get a single customer profile with history
// @route     GET /api/sellers/my-customers/:id
// @access    Private (Seller)
exports.getCustomerProfile = asyncHandler(async (req, res, next) => {
    const sellerId = req.user.sellerId;
    const customerId = req.params.id;

    const user = await User.findById(customerId).select('name phone email nic address');
    if (!user) {
        return next(new ErrorResponse('Customer not found', 404));
    }

    const bookings = await Booking.find({ sellerId, customerId })
        .populate('vehicleId', 'make model year images category')
        .sort('-createdAt');

    const insight = await CustomerInsight.findOne({ sellerId, customerId });

    res.status(200).json({
        success: true,
        data: {
            user,
            insight: insight || { status: 'Neutral', remark: '', rating: 5 },
            history: bookings
        }
    });
});

// @desc      Update or create a customer insight (remark, status, rating)
// @route     PUT /api/sellers/my-customers/:id/insight
// @access    Private (Seller)
exports.updateCustomerInsight = asyncHandler(async (req, res, next) => {
    const sellerId = req.user.sellerId;
    const customerId = req.params.id;
    const { status, remark, rating } = req.body;

    let insight = await CustomerInsight.findOne({ sellerId, customerId });

    if (insight) {
        if (status) insight.status = status;
        if (remark !== undefined) insight.remark = remark;
        if (rating !== undefined) insight.rating = rating;
        await insight.save();
    } else {
        insight = await CustomerInsight.create({
            sellerId,
            customerId,
            status: status || 'Neutral',
            remark: remark || '',
            rating: rating || 5
        });
    }

    res.status(200).json({
        success: true,
        data: insight
    });
});
