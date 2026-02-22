const mongoose = require('mongoose');

const damageReportSchema = new mongoose.Schema(
    {
        bookingId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Booking',
            required: true
        },
        vehicleId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Vehicle',
            required: true
        },
        sellerId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Seller',
            required: true
        },
        description: {
            type: String,
            required: [true, 'Please add a description of the damage'],
            maxlength: [1000, 'Description cannot be more than 1000 characters']
        },
        damageImages: {
            // Cloudinary links
            type: [String],
            default: []
        },
        fineAmount: {
            type: Number,
            required: [true, 'Please declare a fine amount for this breakdown/damage']
        },
        resolved: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// We could add a post-save middleware here to automatically increment the `damageFine` on the linked Booking model

module.exports = mongoose.model('DamageReport', damageReportSchema);
