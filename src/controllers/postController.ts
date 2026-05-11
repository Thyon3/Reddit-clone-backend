import { Request, Response } from 'express';
import Post from '../models/Post';
import User from '../models/User';

export const createPost = async (req: Request, res: Response) => {
  const { communityId, communityImageURL, postData, userId, username, selectedFile } = req.body;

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
      imageURL: selectedFile ? "dummy_image_url" : "" // Placeholder for image upload logic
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
    if (communityId) {
      query = { communityId };
    }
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
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deletePost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  try {
    const post = await Post.findByIdAndDelete(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const votePost = async (req: Request, res: Response) => {
  const { postId, communityId, voteValue, userId } = req.body;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Logic for voting (simulating Firebase transaction)
    // In a real app, you'd check if the user already voted
    post.voteStatus += voteValue;
    await post.save();

    await User.findOneAndUpdate(
      { uid: userId },
      {
        $push: {
          postVotes: {
            postId,
            communityId,
            voteValue
          }
        }
      }
    );

    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
