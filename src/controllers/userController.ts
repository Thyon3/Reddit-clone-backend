import { Request, Response } from 'express';
import User from '../models/User';
import Post from '../models/Post';
import Comment from '../models/Comment';
import cloudinary from '../config/cloudinary';

export const getUserProfile = async (req: Request, res: Response) => {
  const { userId } = req.params; // This might be uid or _id depending on the caller
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const updateProfileImage = async (req: Request, res: Response) => {
  const userId = (req as any).user?.userId;
  
  try {
    let uploadedImageURL = req.body.imageURL;

    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      const uploadRes = await cloudinary.uploader.upload(dataURI, {
        resource_type: 'auto',
        folder: 'profile_pictures'
      });
      uploadedImageURL = uploadRes.secure_url;
    }

    if (!uploadedImageURL) {
      return res.status(400).json({ message: 'No image provided' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { photoURL: uploadedImageURL },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    console.error("Update Profile Image Error: ", error);
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteProfileImage = async (req: Request, res: Response) => {
  const userId = (req as any).user?.userId;
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { photoURL: '' },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'Profile image deleted' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const updateDisplayName = async (req: Request, res: Response) => {
  const { newDisplayName } = req.body;
  const userId = (req as any).user?.userId;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.displayName = newDisplayName;
    await user.save();

    // Propagate change to posts and comments
    await Post.updateMany({ creatorId: userId }, { creatorUsername: newDisplayName });
    await Comment.updateMany({ creatorId: userId }, { creatorDisplayText: newDisplayName });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getUserCommunities = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user.communitySnippets || []);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
export const updateUserSettings = async (req: Request, res: Response) => {
  const { settings } = req.body;
  const userId = (req as any).user?.userId;

  try {
    if (!settings) return res.status(400).json({ message: 'No settings provided' });

    // Build update object using dot notation for deep updates
    const updateObj: any = {};
    if (settings.account) {
      Object.keys(settings.account).forEach(key => {
        updateObj[`settings.account.${key}`] = settings.account[key];
      });
    }
    if (settings.profile) {
      Object.keys(settings.profile).forEach(key => {
        updateObj[`settings.profile.${key}`] = settings.profile[key];
      });
    }
    if (settings.privacy) {
      Object.keys(settings.privacy).forEach(key => {
        updateObj[`settings.privacy.${key}`] = settings.privacy[key];
      });
    }
    if (settings.preferences) {
      Object.keys(settings.preferences).forEach(key => {
        updateObj[`settings.preferences.${key}`] = settings.preferences[key];
      });
    }
    if (settings.notifications) {
      Object.keys(settings.notifications).forEach(key => {
        if (key === 'activity') {
          Object.keys(settings.notifications.activity).forEach(actKey => {
            updateObj[`settings.notifications.activity.${actKey}`] = settings.notifications.activity[actKey];
          });
        } else {
          updateObj[`settings.notifications.${key}`] = settings.notifications[key];
        }
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateObj },
      { new: true, runValidators: false } // Avoid full doc validation
    );

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    console.error("Update User Settings Error: ", error);
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getUserProfileByUsername = async (req: Request, res: Response) => {
  const username = req.params.username as string;
  try {
    let user = await User.findOne({
      $or: [
        { displayName: username },
        { email: new RegExp(`^${username}@`, 'i') }
      ]
    });
    
    if (!user) {
      if (username.match(/^[0-9a-fA-F]{24}$/)) {
        user = await User.findById(username);
      }
    }
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getUserPosts = async (req: Request, res: Response) => {
  const username = req.params.username as string;
  try {
    const user = await User.findOne({
      $or: [
        { displayName: username },
        { email: new RegExp(`^${username}@`, 'i') }
      ]
    });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const posts = await Post.find({ creatorId: user._id.toString() }).sort({ createdAt: -1 });
    const result = posts.map(p => ({ 
      ...p.toObject(), 
      id: p._id,
      createTime: p.createdAt,
      creatorPhotoURL: p.creatorPhotoURL
    }));
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getUserComments = async (req: Request, res: Response) => {
  const username = req.params.username as string;
  try {
    const user = await User.findOne({
      $or: [
        { displayName: username },
        { email: new RegExp(`^${username}@`, 'i') }
      ]
    });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const comments = await Comment.find({ creatorId: user._id.toString() }).sort({ createdAt: -1 });
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

