import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  creatorId: string;
  creatorDisplayText: string;
  communityId: string;
  postId: string;
  postTitle: string;
  text: string;
  parentId?: string;
  depth: number;
  creatorPhotoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema: Schema = new Schema({
  creatorId: { type: String, required: true },
  creatorDisplayText: { type: String, required: true },
  communityId: { type: String, required: true },
  postId: { type: String, required: true, index: true },
  postTitle: { type: String, required: true },
  text: { type: String, required: true },
  parentId: { type: String, index: true },
  depth: { type: Number, default: 0 },
  creatorPhotoURL: { type: String }
}, { timestamps: true });

export default mongoose.model<IComment>('Comment', CommentSchema);
