const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI);

const test = async () => {
    const user = await User.findOne({ email: 'superadmin@lankarent.com' }).select('+password');
    if (!user) {
        console.log("No user found!");
        process.exit();
    }
    console.log("Found user:", user.email);
    console.log("Password hash:", user.password);
    const match = await user.matchPassword('AdminPassword123!');
    console.log("Matches AdminPassword123! ?:", match);
    process.exit();
};
test();
