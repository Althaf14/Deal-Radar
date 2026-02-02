import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    salt: string;
    role: 'customer' | 'shop_owner' | 'admin';
    wishlist: mongoose.Types.ObjectId[];
    searchHistory: { term: string; timestamp: Date }[];
    createdAt: Date;
}

const UserSchema = new Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    salt: { type: String, required: true }, // Needed for PBKDF2
    role: { type: String, enum: ['customer', 'shop_owner', 'admin'], default: 'customer' },
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Shop' }],
    searchHistory: [{
        term: { type: String },
        timestamp: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

// Check if model already exists to prevent overwrite error during hot reload
const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
