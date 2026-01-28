const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const options = {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        };

        await mongoose.connect(process.env.MONGODB_URI, options);

        // Connection event listeners
        mongoose.connection.on('connected', () => {
            console.log('   MongoDB connection established');
        });

        mongoose.connection.on('error', (err) => {
            console.error('   MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('   MongoDB disconnected');
        });

        return true;
    } catch (error) {
        console.error('   MongoDB connection failed:', error.message);
        return false;
    }
};

module.exports = connectDB;
