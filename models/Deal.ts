import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IDeal extends Document {
    shopId: mongoose.Types.ObjectId;
    title: string;
    description: string;
    originalPrice: number;
    discountedPrice: number;
    discountPercentage: number;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    createdAt: Date;
}

const DealSchema = new Schema<IDeal>({
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
    title: { type: String, required: true },
    description: { type: String },
    originalPrice: { type: Number },
    discountedPrice: { type: Number },
    discountPercentage: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const Deal: Model<IDeal> = mongoose.models.Deal || mongoose.model<IDeal>('Deal', DealSchema);

export default Deal;
