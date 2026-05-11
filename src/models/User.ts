import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  uid: string; // From Firebase or local auth
  email: string;
  password?: string; // For local authentication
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
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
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

// Pre-save hook to hash password
UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    const passwordString = this.password?.toString() || '';
    this.password = await bcrypt.hash(passwordString, salt);
  } catch (error) {
    throw error;
  }
});

// Method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
