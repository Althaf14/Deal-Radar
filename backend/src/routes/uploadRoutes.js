const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');

/**
 * Image Upload Routes
 * Each route returns the relative path of the stored file.
 */

// POST /api/upload/profile
router.post('/profile', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
        message: 'Profile image uploaded successfully',
        filePath: `/${req.file.path.replace(/\\/g, '/')}`
    });
});

// POST /api/upload/shop
router.post('/shop', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
        message: 'Shop image uploaded successfully',
        filePath: `/${req.file.path.replace(/\\/g, '/')}`
    });
});

// POST /api/upload/deal
router.post('/deal', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
        message: 'Deal image uploaded successfully',
        filePath: `/${req.file.path.replace(/\\/g, '/')}`
    });
});

// POST /api/upload/product
router.post('/product', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
        message: 'Product image uploaded successfully',
        filePath: `/${req.file.path.replace(/\\/g, '/')}`
    });
});

module.exports = router;
