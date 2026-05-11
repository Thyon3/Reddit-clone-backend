import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  uid: string; // From Firebase or local auth
  email: string;
  displayName?: string;
  photoURL?: string;
  communitySnippets: {
    communityId: string;
    isAdmin?: boolean;
    imageURL?: string;
  }[];
  postVotes: {
    postId: string;
    communityId: string;
    voteValue: number;
  }[];
  savedPosts: {
    postId: string;
    communityId: string;
    postTitle: string;
    communityImageURL: string;
  }[];
}

const UserSchema: Schema = new Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  displayName: { type: String },
  photoURL: { type: String },
  communitySnippets: [{
    communityId: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    imageURL: { type: String }
  }],
  postVotes: [{
    postId: { type: String, required: true },
    communityId: { type: String, required: true },
    voteValue: { type: Number, required: true }
  }],
  savedPosts: [{
    postId: { type: String, required: true },
    communityId: { type: String, required: true },
    postTitle: { type: String, required: true },
    communityImageURL: { type: String }
  }]
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
