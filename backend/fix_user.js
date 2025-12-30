const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const verifyUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/farmer-alert-system');
        console.log('MongoDB Connected');

        const email = 'sauravthespi@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`User ${email} not found.`);
        } else {
            user.isVerified = true;
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();
            console.log(`SUCCESS: User ${email} has been manually VERIFIED.`);
        }
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

verifyUser();
