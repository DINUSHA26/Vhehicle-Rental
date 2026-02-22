const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
            unique: true // A user can only own one shop in this setup
        },
        shopName: {
            type: String,
            required: [true, 'Please add a shop name'],
            trim: true,
            maxlength: [100, 'Shop name cannot take more than 100 characters']
        },
        isApproved: {
            type: Boolean,
            default: false
        },
        logo: {
            type: String,
            default: 'no-photo.jpg'
        },
        location: {
            address: String,
            city: String,
            district: String
        },
        contact: {
            phone: String,
            email: String,
            whatsapp: String
        },
        policies: {
            termsAndConditions: String,
            privacyPolicy: String,
            cancellationPolicy: String
        },
        companyOverview: { type: String, maxlength: 1000 },
        visionStatement: { type: String, maxlength: 500 },
        missionStatement: { type: String, maxlength: 500 },
        enableFeaturedVehicles: { type: Boolean, default: false },
        featuredVehicles: [{
            type: mongoose.Schema.ObjectId,
            ref: 'Vehicle'
        }],
        storefrontTheme: {
            primaryColor: { type: String, default: '#0066FF' },
            heroImage: { type: String, default: 'default-hero.jpg' }
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Virtual for getting all vehicles for a seller
sellerSchema.virtual('vehicles', {
    ref: 'Vehicle',
    localField: '_id',
    foreignField: 'sellerId',
    justOne: false
});

module.exports = mongoose.model('Seller', sellerSchema);
