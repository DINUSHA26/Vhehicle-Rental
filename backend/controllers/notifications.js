const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middlewares/async');
const Notification = require('../models/Notification');

// @desc      Get all notifications for logged-in seller
// @route     GET /api/notifications
// @access    Private
exports.getNotifications = asyncHandler(async (req, res, next) => {
    // Only sellers should have dashboard notifications in this flow
    if (!req.user.sellerId) {
        return next(new ErrorResponse('Not authorized to access notifications', 401));
    }

    const notifications = await Notification.find({ sellerId: req.user.sellerId })
        .populate({ path: 'vehicleId', select: 'name plateNumber images' })
        .sort('-createdAt')
        .limit(20);

    res.status(200).json({
        success: true,
        count: notifications.length,
        data: notifications
    });
});

// @desc      Mark notification as read
// @route     PUT /api/notifications/:id/read
// @access    Private
exports.markAsRead = asyncHandler(async (req, res, next) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        return next(new ErrorResponse('Notification not found', 404));
    }

    // Ensure authorized
    if (notification.sellerId.toString() !== req.user.sellerId.toString()) {
        return next(new ErrorResponse('Not authorized to update this notification', 401));
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
        success: true,
        data: notification
    });
});

// @desc      Clear all read notifications
// @route     DELETE /api/notifications/clear
// @access    Private
exports.clearNotifications = asyncHandler(async (req, res, next) => {
    await Notification.deleteMany({ sellerId: req.user.sellerId, isRead: true });

    res.status(200).json({
        success: true,
        data: {}
    });
});
