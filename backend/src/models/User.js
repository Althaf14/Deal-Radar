const mongoose = require('mongoose');

// User Schema - Stores customer and shop owner details
// Includes usage data for the Recommendation Engine
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['customer', 'shop', 'admin'], // Role-based access
    default: 'customer',
  },
  location: {
    lat: { type: Number, required: false }, // User's location for distance calc
    lng: { type: Number, required: false },
  },
  /**
   * ACADEMIC NOTE: Efficient Image Handling
   * Storing only the relative file path (String) in the database is significantly more efficient 
   * than storing the binary image data (BLOB). It reduces database size, speeds up queries, 
   * and allows the web server to serve static assets directly, which is a standard best practice 
   * in scalable full-stack applications.
   */
  profileImage: {
    type: String,
    default: "/uploads/profiles/default.png"
  },
  // Recommendation System Data
  viewedCategories: [{ type: String }], // Tracks categories user is interested in
  searchedCategories: [{ type: String }], // Tracks categories user searched for
  viewedShops: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shop' }], // Tracks distinct shops viewed
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shop' }], // User's saved shops
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
