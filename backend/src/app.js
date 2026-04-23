const express = require('express');
const cors = require('cors');

const path = require('path');

// Routes
const authRoutes = require('./routes/authRoutes');
const shopRoutes = require('./routes/shopRoutes');
const dealRoutes = require('./routes/dealRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Body parser
app.use('/uploads', express.static(path.join(__dirname, '../uploads'))); // Serve local storage

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/track', trackingRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', require('./routes/reviewRoutes'));

// Root Endpoint
app.get('/', (req, res) => {
    res.send('DealRadar API is running...');
});

module.exports = app;
