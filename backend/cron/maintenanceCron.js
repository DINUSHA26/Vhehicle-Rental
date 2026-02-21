const cron = require('node-cron');
const mongoose = require('mongoose');
const Vehicle = require('../models/Vehicle');
const Maintenance = require('../models/Maintenance');
const Notification = require('../models/Notification');

// Run daily at Midnight
cron.schedule('0 0 * * *', async () => {
    console.log('[CRON] Executing Maintenance & Compliance scanning protocols...');

    try {
        const today = new Date();
        // Zero out time
        today.setHours(0, 0, 0, 0);

        // Calculate Target Dates
        const datePlus7 = new Date(today);
        datePlus7.setDate(today.getDate() + 7);

        const datePlus2 = new Date(today);
        datePlus2.setDate(today.getDate() + 2);

        // 1. Advance Reminders (7 Days for Insurance & License Expiries)
        // Find vehicles where expiry is exactly 7 days away
        const vehicles = await Vehicle.find({});

        for (const v of vehicles) {
            // Check Insurance Expiry
            if (v.insuranceExpiryDate) {
                const insDate = new Date(v.insuranceExpiryDate);
                insDate.setHours(0, 0, 0, 0);
                if (insDate.getTime() === datePlus7.getTime()) {
                    await sendExpiryNotification(v, 'Insurance', insDate);
                }
            }

            // Check License Expiry
            if (v.licenseExpiryDate) {
                const licDate = new Date(v.licenseExpiryDate);
                licDate.setHours(0, 0, 0, 0);
                if (licDate.getTime() === datePlus7.getTime()) {
                    await sendExpiryNotification(v, 'License', licDate);
                }
            }
        }

        // 2. Scheduled Maintenance 2-Day Alerts
        const upcomingMaintenances = await Maintenance.find({
            startDate: { $exists: true, $ne: null }
        }).populate('vehicleId');

        for (const m of upcomingMaintenances) {
            const startDate = new Date(m.startDate);
            startDate.setHours(0, 0, 0, 0);

            if (startDate.getTime() === datePlus2.getTime() && m.vehicleId) {
                // Check if notification already exists to avoid dupes in case cron runs twice
                const exists = await Notification.findOne({
                    sellerId: m.sellerId,
                    vehicleId: m.vehicleId._id,
                    type: 'MaintenanceAlert',
                    message: { $regex: 'is starting in precisely 2 days' }
                });

                if (!exists) {
                    await Notification.create({
                        sellerId: m.sellerId,
                        vehicleId: m.vehicleId._id,
                        type: 'MaintenanceAlert',
                        message: `Automated Reminder: Your scheduled ${m.type} for ${m.vehicleId.plateNumber || m.vehicleId.name} is starting in precisely 2 days.`,
                        actionPath: `/seller/maintenance` // Quick link to ledger
                    });
                    console.log(`[CRON] Fired 2-day reminder for Maintenance ID ${m._id}`);
                }
            }
        }

        // 3. Status State Machine Enforcer: Shift Vehicle to 'Maintenance' start date reached
        const activeMaintenances = await Maintenance.find({
            type: { $in: ['Service', 'Repair'] },
            startDate: { $lte: new Date(new Date().setHours(23, 59, 59, 999)) },
            endDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        });

        const maintenanceVehicleIds = activeMaintenances.map(m => m.vehicleId.toString());

        // Shift all vehicles with currently active maintenance blocks to 'Maintenance' status
        for (const vid of maintenanceVehicleIds) {
            await Vehicle.findByIdAndUpdate(vid, { status: 'Maintenance' });
        }

        // Revert expired maintenance vehicles back to 'Available' / 'Booked' gracefully if they are stuck
        const vehiclesInMaintenance = await Vehicle.find({ status: 'Maintenance' });
        for (const v of vehiclesInMaintenance) {
            if (!maintenanceVehicleIds.includes(v._id.toString())) {
                // Determine if it should actually be 'Booked' or 'Processing' by an intersecting booking?
                // For simplicity, fallback to 'Available' - normal flows will override processing
                await Vehicle.findByIdAndUpdate(v._id, { status: 'Available' });
                console.log(`[CRON] Reverted Vehicle ${v.plateNumber} to Available (Maintenance expired).`);
            }
        }

        console.log('[CRON] Scanning lifecycle complete.');

    } catch (error) {
        console.error('[CRON Error] Failed to execute daily scans:', error);
    }
});

async function sendExpiryNotification(vehicle, type, targetDate) {
    const exists = await Notification.findOne({
        sellerId: vehicle.sellerId,
        vehicleId: vehicle._id,
        type: 'MaintenanceAlert',
        message: { $regex: `is due for ${type} renewal` }
    });

    if (!exists) {
        const formattedDate = targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        await Notification.create({
            sellerId: vehicle.sellerId,
            vehicleId: vehicle._id,
            type: 'MaintenanceAlert',
            message: `Reminder: Vehicle [${vehicle.plateNumber || vehicle.name}] is due for ${type} renewal on ${formattedDate}. Would you like to log this and block dates now?`,
            actionPath: `/seller/maintenance/new?vehicleId=${vehicle._id}&type=${type}` // The Quick Block Magic Link
        });
        console.log(`[CRON] Fired 7-day ${type} compliance reminder for Vehicle: ${vehicle.plateNumber}`);
    }
}
