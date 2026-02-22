const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        sellerId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Seller',
            required: true
        },
        vehicleId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Vehicle'
        },
        type: {
            type: String,
            required: true,
            enum: ['System', 'Booking', 'MaintenanceAlert']
        },
        message: {
            type: String,
            required: true
        },
        actionPath: {
            type: String // To allow "Quick Block Action" clicks
        },
        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Notification', notificationSchema);
