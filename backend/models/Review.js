const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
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
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            required: [true, 'Please add a rating between 1 and 5']
        },
        comment: {
            type: String,
            required: [true, 'Please add a comment'],
            maxlength: [500, 'Comment can not be more than 500 characters']
        }
    },
    {
        timestamps: true
    }
);

// Prevent a user from submitting more than one review per vehicle
reviewSchema.index({ vehicleId: 1, customerId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
