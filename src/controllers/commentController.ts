import { Request, Response } from 'express';
import Comment from '../models/Comment';
import Post from '../models/Post';
import User from '../models/User';

export const createComment = async (req: Request, res: Response) => {
  const { creatorDisplayText, communityId, postId, postTitle, text, parentId, depth } = req.body;
  const creatorId = (req as any).user?.userId;

  try {
    if (!text || !postId || !communityId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const user = await User.findById(creatorId);
    const creatorPhotoURL = user?.photoURL;

    const newComment = new Comment({
      creatorId,
      creatorDisplayText: creatorDisplayText || user?.displayName || 'Anonymous',
      communityId,
      postId,
      postTitle: postTitle || 'Untitled Post',
      text,
      parentId: parentId || undefined,
      depth: depth || 0,
      creatorPhotoURL
    });

    await newComment.save();

    // Increment post comment count
    await Post.findByIdAndUpdate(postId, {
      $inc: { numberOfComments: 1 }
    });

    res.status(201).json({
      id: newComment._id,
      creatorId: newComment.creatorId,
      creatorDisplayText: newComment.creatorDisplayText,
      communityId: newComment.communityId,
      postId: newComment.postId,
      postTitle: newComment.postTitle,
      text: newComment.text,
      parentId: newComment.parentId,
      depth: newComment.depth,
      creatorPhotoURL: newComment.creatorPhotoURL,
      createdAt: newComment.createdAt
    });
  } catch (error) {
    console.error("createComment error:", error);
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getComments = async (req: Request, res: Response) => {
  const { postId } = req.params;
  try {
    const comments = await Comment.find({ postId }).sort({ createdAt: -1 });
    const mappedComments = comments.map(c => ({
      id: c._id,
      creatorId: c.creatorId,
      creatorDisplayText: c.creatorDisplayText,
      communityId: c.communityId,
      postId: c.postId,
      postTitle: c.postTitle,
      text: c.text,
      parentId: c.parentId,
      depth: c.depth,
      creatorPhotoURL: c.creatorPhotoURL,
      createdAt: c.createdAt
    }));
    res.status(200).json(mappedComments);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  const { commentId } = req.params;
  try {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const postId = comment.postId;
    await Comment.findByIdAndDelete(commentId);

    // Decrement post comment count
    await Post.findByIdAndUpdate(postId, {
      $inc: { numberOfComments: -1 }
    });

    res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
