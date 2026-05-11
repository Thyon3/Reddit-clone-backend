import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  communityId: string;
  creatorId: string;
  creatorUsername: string;
  title: string;
  body: string;
  numberOfComments: number;
  voteStatus: number;
  imageURL?: string;
  communityImageURL?: string;
}

const PostSchema: Schema = new Schema({
  communityId: { type: String, required: true },
  creatorId: { type: String, required: true },
  creatorUsername: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  numberOfComments: { type: Number, default: 0 },
  voteStatus: { type: Number, default: 0 },
  imageURL: { type: String },
  communityImageURL: { type: String }
}, { timestamps: true });

export default mongoose.model<IPost>('Post', PostSchema);
