const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`CRITICAL DATABASE ERROR: ${error.message}`);
        console.error("Please ensure your IP is whitelisted in MongoDB Atlas: https://www.mongodb.com/docs/atlas/security-whitelist/");
        // We will not exit(1) here so the server stays up and provides better feedback to the logs
    }
};

module.exports = connectDB;
