const cron = require('node-cron');
const Deal = require('../models/Deal');

const setupCronJobs = () => {
    // Run every day at midnight
    cron.schedule('0 0 * * *', async () => {
        try {
            console.log('Running auto-expiry cron job...');
            const today = new Date();

            const result = await Deal.deleteMany(
                { endDate: { $lt: today } }
            );

            console.log(`Auto-removed ${result.deletedCount} expired deals.`);
        } catch (error) {
            console.error('Error in auto-expiry cron job:', error);
        }
    });
};

module.exports = setupCronJobs;
