const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * ACADEMIC NOTE: Why Multer?
 * Multer is a middleware for handling multipart/form-data, which is primarily used for uploading files.
 * In a Node.js/Express environment, it is the industry standard for parsing file streams.
 * 
 * Why Local Storage?
 * For college-level or academic projects, local storage is preferred over cloud services (like Cloudinary or AWS S3) 
 * because it eliminates external dependencies, reduces costs, and simplifies the deployment environment. 
 * It allows students to demonstrate full-stack ownership of the data lifecycle.
 */

// Ensure directories exist (Safety check)
const uploadDirs = ['uploads/profiles', 'uploads/shops', 'uploads/deals', 'uploads/products'];
uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configure Storage Engine
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Determine subfolder based on request path
        const route = req.originalUrl.split('/').pop();
        let folder = 'uploads/';

        switch (route) {
            case 'profile': folder += 'profiles'; break;
            case 'shop': folder += 'shops'; break;
            case 'deal': folder += 'deals'; break;
            case 'product': folder += 'products'; break;
            default: folder += 'misc';
        }
        cb(null, folder);
    },
    filename: (req, file, cb) => {
        /**
         * SECURITY CONSIDERATION:
         * Using original filenames is dangerous (path injection, collisions). 
         * We append a timestamp and a random number to ensure uniqueness.
         */
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

// File Filter for Image Types
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Only images (jpg, jpeg, png) are allowed!'));
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB Limit
    fileFilter: fileFilter
});

module.exports = upload;
