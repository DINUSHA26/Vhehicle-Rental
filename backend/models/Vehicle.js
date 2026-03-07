const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
    {
        sellerId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Seller',
            required: true
        },
        name: {
            type: String,
            required: [true, 'Please add a vehicle name'],
            trim: true,
            maxlength: [50, 'Name can not be more than 50 characters']
        },
        category: {
            type: String,
            required: [true, 'Please specify category'],
            enum: ['Cars', 'SUVs', 'Vans', 'Lorries', 'Bikes', 'Three-wheels']
        },
        brand: {
            type: String,
            required: [true, 'Please add a brand']
        },
        model: {
            type: String,
            required: [true, 'Please add a model']
        },
        year: {
            type: Number,
            required: [true, 'Please add manufacturing year']
        },
        plateNumber: {
            type: String,
            required: [true, 'Please add plate number'],
            unique: true
        },
        currentMileage: {
            type: Number,
            required: [true, 'Please add current mileage']
        },
        transmission: {
            type: String,
            required: [true, 'Please add transmission type'],
            enum: ['Manual', 'Automatic', 'Hybrid', 'EV']
        },
        fuelType: {
            type: String,
            required: [true, 'Please add fuel type'],
            enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid']
        },
        mileageLimit: {
            type: Number,
            required: [true, 'Please add daily mileage limit (km)'],
            default: 100
        },
        pricePerDay: {
            type: Number,
            required: [true, 'Please add daily rental price']
        },
        extraKmPrice: {
            type: Number,
            required: [true, 'Please add extra price per km']
        },
        bookingCharge: {
            type: Number,
            required: [true, 'Please add booking charge']
        },
        bookingDeposit: {
            type: Number,
            required: [true, 'Please add booking deposit']
        },
        insuranceExpiryDate: {
            type: Date,
            required: [true, 'Please add insurance expiry date']
        },
        licenseExpiryDate: {
            type: Date,
            required: [true, 'Please add license / revenue license expiry date']
        },
        nextServiceMileage: {
            type: Number,
            required: [true, 'Please add next service mileage']
        },
        images: {
            // Array of Cloudinary URLs
            type: [String],
            default: ['default-vehicle.jpg']
        },
        locationDistrict: {
            type: String,
            required: [true, 'Please select district']
        },
        locationTown: {
            type: String,
            required: [true, 'Please provide town name']
        },
        is_listed: {
            type: Boolean,
            default: true
        },
        status: {
            type: String,
            enum: ['Available', 'Booked', 'Processing', 'Maintenance', 'Archived'],
            default: 'Available'
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
