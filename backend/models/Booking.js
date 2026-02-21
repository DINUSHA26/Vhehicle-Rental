const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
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
        customerId: {
            // In case of walk-ins, this might be null, and we might log basic manual info
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: false
        },
        walkInCustomerData: {
            // Used if it is a manual booking without an account
            name: String,
            phone: String,
            nic: String
        },
        startDate: {
            type: Date,
            required: [true, 'Please provide start date']
        },
        endDate: {
            type: Date,
            required: [true, 'Please provide end date']
        },
        status: {
            type: String,
            enum: ['Pending', 'Confirmed', 'In-Process', 'Completed', 'Canceled'],
            default: 'Pending'
        },
        slipImage: {
            type: String, // Cloudinary link for payment verifications
        },
        idDocument: {
            type: String, // Cloudinary link for ID/Passport
        },
        termsAccepted: {
            type: Boolean,
            default: false
        },
        securityAsset: {
            // Held IDs or Key money amount tracked
            type: String,
            default: 'None'
        },
        paymentDetails: {
            bookingCharge: { type: Number, default: 0 },
            balanceDue: { type: Number, default: 0 }
        },
        odometer: {
            pickupMileage: { type: Number, default: 0 },
            returnMileage: { type: Number, default: 0 }
        },
        calculatedFines: {
            extraMileageFine: { type: Number, default: 0 },
            damageFine: { type: Number, default: 0 },
            lateReturnFine: { type: Number, default: 0 }
        },
        finalPrice: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Booking', bookingSchema);
