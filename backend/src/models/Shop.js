const mongoose = require('mongoose');

// Shop Schema - Stores shop details, connected to a shop owner
const shopSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    categories: {
        type: [String],
        required: true, // e.g., ['Electronics', 'Home Decor']
    },
    rating: {
        type: Number,
        default: 0, // Average rating
    },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    /**
     * ACADEMIC NOTE: Why store paths?
     * By storing relative URLs (e.g., "/uploads/shops/abc.jpg"), we decouple the storage location 
     * from the database logic. This allows for easier migration to cloud storage (like AWS S3) 
     * in the future by simply updating the prefix, without altering the database schema.
     */
    shopImage: {
        type: String,
        required: false
    },
    // Admin Moderation
    isBlocked: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

shopSchema.index({ name: 'text', categories: 'text' });

module.exports = mongoose.model('Shop', shopSchema);
