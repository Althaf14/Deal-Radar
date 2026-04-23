const dotenv = require('dotenv');
// Load env vars at the very top
dotenv.config();

const connectDB = require('./utils/db');
const app = require('./app');

const setupCronJobs = require('./utils/cron');

// Connect to Database
connectDB();

// Initialize cron jobs
setupCronJobs();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

