const mongoose = require('mongoose');

const customerInsightSchema = new mongoose.Schema({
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
    status: {
        type: String,
        enum: ['Trusted', 'Neutral', 'Blacklisted'],
        default: 'Neutral'
    },
    remark: {
        type: String,
        default: ''
    },
    rating: {
        type: Number,
        default: 5
    }
}, { timestamps: true });

customerInsightSchema.index({ sellerId: 1, customerId: 1 }, { unique: true });

module.exports = mongoose.model('CustomerInsight', customerInsightSchema);
