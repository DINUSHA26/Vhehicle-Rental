const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema(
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
        type: {
            type: String,
            required: [true, 'Please specify maintenance type'],
            enum: ['Service', 'Insurance', 'License', 'Repair']
        },
        cost: {
            type: Number,
            required: [true, 'Please add cost associated with task']
        },
        newExpiryDate: {
            type: Date // only used for Insurance / License
        },
        startDate: {
            type: Date
        },
        endDate: {
            type: Date
        },
        newNextServiceMileage: {
            type: Number // only used for Service
        },
        notes: {
            type: String,
            maxlength: [500, 'Notes cannot be more than 500 characters']
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Maintenance', maintenanceSchema);
