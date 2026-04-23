const mongoose = require('mongoose');
const dns = require('dns');

// Force Node.js to use Google's public DNS servers for resolving the MongoDB SRV record
// This fixes 'querySrv ECONNREFUSED' bugs caused by strict local ISPs or Windows DNS adapters.
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Connect to MongoDB
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`CRITICAL DATABASE ERROR: ${error.message}`);
        console.error("Please ensure your IP is whitelisted in MongoDB Atlas: https://www.mongodb.com/docs/atlas/security-whitelist/");
    }
};

module.exports = connectDB;
