import mongoose, { Schema, Document } from 'mongoose';

export interface ICommunity extends Document {
  name: string;
  creatorId: string;
  numberOfMembers: number;
  privacyType: 'public' | 'restricted' | 'private';
  imageURL?: string;
  bannerURL?: string;
  description?: string;
  adminIds: string[];
}

const CommunitySchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  creatorId: { type: String, required: true },
  numberOfMembers: { type: Number, default: 1 },
  privacyType: { 
    type: String, 
    enum: ['public', 'restricted', 'private'], 
    default: 'public' 
  },
  imageURL: { type: String },
  bannerURL: { type: String },
  description: { type: String, default: '' },
  adminIds: [{ type: String }]
}, { timestamps: true });

export default mongoose.model<ICommunity>('Community', CommunitySchema);
