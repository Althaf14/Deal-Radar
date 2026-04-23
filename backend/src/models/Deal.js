const mongoose = require('mongoose');

// Deal Schema - Represents an active offer from a shop
const dealSchema = new mongoose.Schema({
    shopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    discountPercentage: {
        type: Number,
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    /**
     * ACADEMIC NOTE: Data Integrity and Efficiency
     * Using a simple String pointer for images ensures the Mongoose document remains lightweight. 
     * This is critical for the DealRadar recommendation engine, as it allows fast retrieval 
     * of many deal records without overwhelming the memory heap with binary image data.
     */
    dealImage: {
        type: String,
        required: false
    },
    dealImages: {
        type: [String],
        default: []
    },
    // Track deal category (Shop-wide vs Specific Product)
    type: {
        type: String,
        enum: ['shop', 'product'],
        default: 'shop'
    },
    productName: {
        type: String,
        required: function() { return this.type === 'product'; }
    },
    // Track user engagement
    views: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 0
    },
    numReviews: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('Deal', dealSchema);
