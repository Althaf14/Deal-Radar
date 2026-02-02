import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IShop extends Document {
    ownerId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    category: string;
    address: string;
    location: {
        type: 'Point';
        coordinates: number[]; // [Longitude, Latitude]
    };
    phone: string;
    images: string[];
    ratingAvg: number;
    ratingCount: number;
    createdAt: Date;
}

const ShopSchema = new Schema<IShop>({
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true }, // One shop per owner for simplicity? prompt says "Shop Owners", usually 1-to-N or 1-to-1. Let's assume 1 shop per owner for this MVP/Project unless specified. "Shop Owners can create new offers..." - implies they manage *their* storefront.
    name: { type: String, required: true },
    description: { type: String },
    category: { type: String, required: true },
    address: { type: String, required: true },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    phone: { type: String },
    images: [{ type: String }],
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

// Create 2dsphere index for geospatial queries
ShopSchema.index({ location: '2dsphere' });

const Shop: Model<IShop> = mongoose.models.Shop || mongoose.model<IShop>('Shop', ShopSchema);

export default Shop;
