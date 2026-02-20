const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

const clearDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const db = mongoose.connection.db;

        // Keep the SuperAdmin user
        const User = mongoose.model('User', new mongoose.Schema({ email: String, role: String }, { strict: false }));

        console.log('Clearing old data but keeping SuperAdmin...');

        // Remove all non-SuperAdmin users
        await User.deleteMany({ email: { $ne: 'superadmin@lankarent.com' } });
        console.log('Removed old users.');

        // Get collection names
        const collections = await db.listCollections().toArray();
        const colNames = collections.map(c => c.name);

        if (colNames.includes('sellers')) {
            await db.collection('sellers').deleteMany({});
            console.log('Removed sellers.');
        }
        if (colNames.includes('vehicles')) {
            await db.collection('vehicles').deleteMany({});
            console.log('Removed vehicles.');
        }
        if (colNames.includes('reviews')) {
            await db.collection('reviews').deleteMany({});
        }
        if (colNames.includes('bookings')) {
            await db.collection('bookings').deleteMany({});
        }
        if (colNames.includes('customers')) {
            await db.collection('customers').deleteMany({});
        }

        console.log('All dummy data completely cleared.');
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

clearDB();
