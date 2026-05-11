import { Request, Response } from 'express';
import Community from '../models/Community';
import Post from '../models/Post';

export const getSearchData = async (req: Request, res: Response) => {
  try {
    const communities = await Community.find({ privacyType: 'public' });
    const posts = await Post.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ communities, posts });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
