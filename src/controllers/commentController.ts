import { Request, Response } from 'express';
import Comment from '../models/Comment';
import Post from '../models/Post';

export const createComment = async (req: Request, res: Response) => {
  const { creatorDisplayText, communityId, postId, postTitle, text, parentId, depth } = req.body;
  const creatorId = (req as any).user?.userId;

  try {
    const newComment = new Comment({
      creatorId,
      creatorDisplayText,
      communityId,
      postId,
      postTitle,
      text,
      parentId,
      depth: depth || 0
    });

    await newComment.save();

    // Increment post comment count
    await Post.findByIdAndUpdate(postId, {
      $inc: { numberOfComments: 1 }
    });

    res.status(201).json(newComment);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getComments = async (req: Request, res: Response) => {
  const { postId } = req.params;
  try {
    const comments = await Comment.find({ postId }).sort({ createdAt: -1 });
    res.status(200).json(comments);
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
