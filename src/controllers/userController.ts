import { Request, Response } from 'express';
import User from '../models/User';
import Post from '../models/Post';
import Comment from '../models/Comment';

export const getUserProfile = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const updateProfileImage = async (req: Request, res: Response) => {
  const { userId, imageURL } = req.body;
  try {
    const user = await User.findOneAndUpdate(
      { uid: userId },
      { photoURL: imageURL },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteProfileImage = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findOneAndUpdate(
      { uid: userId },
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
  const { userId, newDisplayName } = req.body;
  try {
    const user = await User.findOneAndUpdate(
      { uid: userId },
      { displayName: newDisplayName },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Propagate change to posts and comments
    await Post.updateMany({ creatorId: userId }, { creatorUsername: newDisplayName });
    await Comment.updateMany({ creatorId: userId }, { creatorDisplayText: newDisplayName });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
