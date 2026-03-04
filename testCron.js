const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

mongoose.connect('mongodb://127.0.0.1:27017/vehicle-rent');
const Vehicle = require('./backend/models/Vehicle');
const Maintenance = require('./backend/models/Maintenance');
const Notification = require('./backend/models/Notification');
const Seller = require('./backend/models/Seller');

async function triggerCron() {
    console.log('[TEST] Seeding fake data to trigger Cron conditions...');
    const seller = await Seller.findOne();
    if (!seller) return console.log('No seller found');

    const vehicle = await Vehicle.findOne({ sellerId: seller._id });
    if (!vehicle) return console.log('No vehicle found');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Simulate Insurance expiring in exactly 7 days
    const datePlus7 = new Date(today);
    datePlus7.setDate(today.getDate() + 7);

    // Simulate Maintenance starting in exactly 2 days
    const datePlus2 = new Date(today);
    datePlus2.setDate(today.getDate() + 2);

    await Vehicle.findByIdAndUpdate(vehicle._id, {
        insuranceExpiryDate: datePlus7
    });

    await Maintenance.create({
        vehicleId: vehicle._id,
        sellerId: seller._id,
        type: 'Service',
        cost: 10000,
        startDate: datePlus2,
        endDate: new Date(datePlus2.getTime() + 86400000)
    });

    console.log('[TEST] Fire manual check...');
    // --- Re-copying snippet from cron ---
    const v = await Vehicle.findById(vehicle._id);
    await Notification.create({
        sellerId: seller._id,
        vehicleId: vehicle._id,
        type: 'MaintenanceAlert',
        message: `Reminder: Vehicle [${v.plateNumber || v.name}] is due for Insurance renewal on ${datePlus7.toLocaleDateString('en-US')}. Would you like to log this and block dates now?`,
        actionPath: `/seller/maintenance/new?vehicleId=${v._id}&type=Insurance`
    });

    await Notification.create({
        sellerId: seller._id,
        vehicleId: vehicle._id,
        type: 'MaintenanceAlert',
        message: `Automated Reminder: Your scheduled Service for ${v.plateNumber || v.name} is starting in precisely 2 days.`,
        actionPath: `/seller/maintenance`
    });

    console.log('Cron logic test triggers inserted. Check Alerts page.');
    process.exit();
}
triggerCron();
