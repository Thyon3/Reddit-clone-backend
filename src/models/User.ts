import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  uid: string;
  email: string;
  password?: string;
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
  settings: {
    account: {
      gender: string;
      locationCustomization: string;
      twoFactorEnabled: boolean;
    };
    profile: {
      about: string;
      socialLinks: { platform: string; url: string }[];
      nsfw: boolean;
      activeCommunityVisibility: boolean;
      contentVisibility: boolean;
    };
    privacy: {
      allowFollowing: boolean;
      chatRequests: string;
      personalizeAds: boolean;
    };
    preferences: {
      displayLanguage: string;
      contentLanguages: string[];
      showMatureContent: boolean;
      blurMatureMedia: boolean;
      showRecommendations: boolean;
      autoplayMedia: boolean;
      reduceMotion: boolean;
      displayMode: string;
      useCommunityThemes: boolean;
      openInNewTab: boolean;
      defaultFeedView: string;
    };
    notifications: {
      communityNotifications: boolean;
      webPushNotifications: boolean;
      chatMessages: string;
      chatRequests: string;
      activity: {
        mentions: boolean;
        comments: boolean;
        upvotesPosts: boolean;
        upvotesComments: boolean;
        replies: boolean;
        newFollowers: boolean;
      };
    };
  };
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
  }],
  settings: {
    account: {
      gender: { type: String, default: 'Man' },
      locationCustomization: { type: String, default: 'Use approximate location (based on IP)' },
      twoFactorEnabled: { type: Boolean, default: false }
    },
    profile: {
      about: { type: String, default: '' },
      socialLinks: [{ platform: String, url: String }],
      nsfw: { type: Boolean, default: false },
      activeCommunityVisibility: { type: Boolean, default: true },
      contentVisibility: { type: Boolean, default: true }
    },
    privacy: {
      allowFollowing: { type: Boolean, default: true },
      chatRequests: { type: String, default: 'Everyone' },
      personalizeAds: { type: Boolean, default: true }
    },
    preferences: {
      displayLanguage: { type: String, default: 'English (US)' },
      contentLanguages: [{ type: String }],
      showMatureContent: { type: Boolean, default: false },
      blurMatureMedia: { type: Boolean, default: false },
      showRecommendations: { type: Boolean, default: true },
      autoplayMedia: { type: Boolean, default: true },
      reduceMotion: { type: Boolean, default: false },
      displayMode: { type: String, default: 'Auto' },
      useCommunityThemes: { type: Boolean, default: true },
      openInNewTab: { type: Boolean, default: false },
      defaultFeedView: { type: String, default: 'Card' }
    },
    notifications: {
      communityNotifications: { type: Boolean, default: true },
      webPushNotifications: { type: Boolean, default: false },
      chatMessages: { type: String, default: 'All on' },
      chatRequests: { type: String, default: 'All on' },
      activity: {
        mentions: { type: Boolean, default: true },
        comments: { type: Boolean, default: true },
        upvotesPosts: { type: Boolean, default: true },
        upvotesComments: { type: Boolean, default: true },
        replies: { type: Boolean, default: true },
        newFollowers: { type: Boolean, default: true }
      }
    }
  }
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
