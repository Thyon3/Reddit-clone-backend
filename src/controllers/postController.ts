import { Request, Response } from 'express';
import Post from '../models/Post';
import User from '../models/User';

export const createPost = async (req: Request, res: Response) => {
  const { communityId, communityImageURL, postData, username, selectedFile } = req.body;
  const userId = (req as any).user?.userId;
  try {
    const newPost = new Post({
      communityId,
      communityImageURL: communityImageURL || "",
      creatorId: userId,
      creatorUsername: username,
      title: postData.title,
      body: postData.body,
      numberOfComments: 0,
      voteStatus: 0,
      imageURL: selectedFile ? "dummy_image_url" : ""
    });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getPosts = async (req: Request, res: Response) => {
  const { communityId } = req.query;
  try {
    let query = {};
    if (communityId) query = { communityId };
    const posts = await Post.find(query).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getPostById = async (req: Request, res: Response) => {
  const { postId } = req.params;
  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deletePost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  try {
    const post = await Post.findByIdAndDelete(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const handlePostVote = async (req: Request, res: Response) => {
  const { postId, voteValue, communityId } = req.body;
  const userId = (req as any).user?.userId;
  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const existingVote = user.postVotes.find(v => v.postId === postId);
    let voteChange = voteValue;

    if (!existingVote) {
      user.postVotes.push({ postId, communityId, voteValue });
      voteChange = voteValue;
    } else {
      if (existingVote.voteValue === voteValue) {
        user.postVotes = user.postVotes.filter(v => v.postId !== postId);
        voteChange = -voteValue;
      } else {
        existingVote.voteValue = voteValue;
        voteChange = 2 * voteValue;
      }
    }

    post.voteStatus += voteChange;
    await post.save();
    await user.save();

    res.status(200).json({ voteStatus: post.voteStatus });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const savePost = async (req: Request, res: Response) => {
  const { postId, communityId, postTitle, communityImageURL } = req.body;
  const userId = (req as any).user?.userId;
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $push: { savedPosts: { postId, communityId, postTitle, communityImageURL: communityImageURL || "" } } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'Post saved successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const unsavePost = async (req: Request, res: Response) => {
  const { postId } = req.body;
  const userId = (req as any).user?.userId;
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { savedPosts: { postId } } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'Post unsaved successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getSavedPosts = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user.savedPosts);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getPostVotes = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user.postVotes);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getCommunityPostVotes = async (req: Request, res: Response) => {
  const { userId, communityId } = req.params;
  try {
    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const votes = user.postVotes.filter(v => v.communityId === communityId);
    res.status(200).json(votes);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
