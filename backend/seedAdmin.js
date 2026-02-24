const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load env vars
dotenv.config({ path: './.env' });

mongoose.connect(process.env.MONGODB_URI);

const seedAdmin = async () => {
    try {
        const existingAdmin = await User.findOne({ email: 'superadmin@lankarent.com' });
        if (existingAdmin) {
            console.log('Super Admin already exists!');
            process.exit();
        }

        const admin = await User.create({
            name: 'System Admin',
            email: 'superadmin@lankarent.com',
            password: 'AdminPassword123!',
            phone: '0000000000',
            role: 'SuperAdmin'
        });

        console.log('Super Admin created successfully:', admin.email);
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedAdmin();
