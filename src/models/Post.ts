import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  communityId: string;
  creatorId: string;
  creatorUsername: string;
  title: string;
  body?: string;
  postType: 'text' | 'image' | 'video' | 'link';
  numberOfComments: number;
  voteStatus: number;
  imageURL?: string;
  videoURL?: string;
  linkURL?: string;
  communityImageURL?: string;
  creatorPhotoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema: Schema = new Schema({
  communityId: { type: String, required: false },
  creatorId: { type: String, required: true },
  creatorUsername: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String },
  postType: { type: String, enum: ['text', 'image', 'video', 'link'], default: 'text' },
  numberOfComments: { type: Number, default: 0 },
  voteStatus: { type: Number, default: 0 },
  imageURL: { type: String },
  videoURL: { type: String },
  linkURL: { type: String },
  communityImageURL: { type: String },
  creatorPhotoURL: { type: String }
}, { timestamps: true });

export default mongoose.model<IPost>('Post', PostSchema);
