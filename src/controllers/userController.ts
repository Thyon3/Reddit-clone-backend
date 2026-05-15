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
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Deep merge settings
    if (settings) {
      if (settings.account) user.settings.account = { ...user.settings.account, ...settings.account };
      if (settings.profile) user.settings.profile = { ...user.settings.profile, ...settings.profile };
      if (settings.privacy) user.settings.privacy = { ...user.settings.privacy, ...settings.privacy };
      if (settings.preferences) user.settings.preferences = { ...user.settings.preferences, ...settings.preferences };
      if (settings.notifications) {
        if (settings.notifications.activity) {
          user.settings.notifications.activity = { ...user.settings.notifications.activity, ...settings.notifications.activity };
          delete settings.notifications.activity;
        }
        user.settings.notifications = { ...user.settings.notifications, ...settings.notifications };
      }
    }

    user.markModified('settings');
    await user.save();

    res.status(200).json(user);
  } catch (error) {
    console.error("Update User Settings Error: ", error);
    res.status(500).json({ message: (error as Error).message });
  }
};
