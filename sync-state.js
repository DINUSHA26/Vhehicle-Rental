const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

mongoose.connect('mongodb://127.0.0.1:27017/vehicle-rent');
const Vehicle = require('./backend/models/Vehicle');
const Booking = require('./backend/models/Booking');

async function sync() {
    console.log("Starting DB State Machine Sync...");
    const bookings = await Booking.find({ status: { $in: ['Confirmed', 'In-Process'] } });

    for (let b of bookings) {
        const vStatus = b.status === 'In-Process' ? 'Processing' : 'Booked';
        await Vehicle.findByIdAndUpdate(b.vehicleId, { status: vStatus });
        console.log(`Re-mapped Vehicle ${b.vehicleId} to ${vStatus}`);
    }
    console.log('Retroactive Vehicle State Sync Complete.');
    process.exit();
}
sync();
