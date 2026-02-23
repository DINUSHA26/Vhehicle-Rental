const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

const purge = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const db = mongoose.connection.db;

        console.log("Removing all users except superadmin...");
        const res1 = await db.collection('users').deleteMany({ role: { $ne: 'SuperAdmin' } });
        console.log("Users deleted:", res1.deletedCount);

        console.log("Removing all sellers...");
        const res2 = await db.collection('sellers').deleteMany({});
        console.log("Sellers deleted:", res2.deletedCount);

        const remainingUsers = await db.collection('users').find({}).toArray();
        console.log("Remaining users in DB:", remainingUsers.map(u => ({ email: u.email, role: u.role })));

        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

purge();
