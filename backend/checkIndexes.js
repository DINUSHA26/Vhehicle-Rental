const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Seller = require('./models/Seller');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI);

const checkIndices = async () => {
    try {
        const userIndexes = await User.collection.indexes();
        console.log("User Indexes:", userIndexes);

        const sellerIndexes = await Seller.collection.indexes();
        console.log("Seller Indexes:", sellerIndexes);

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkIndices();
