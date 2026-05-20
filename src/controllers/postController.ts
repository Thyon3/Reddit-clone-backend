import { Request, Response } from 'express';
import Post from '../models/Post';
import User from '../models/User';
import cloudinary from '../config/cloudinary';

export const createPost = async (req: Request, res: Response) => {
  let { communityId, communityImageURL, postData, username } = req.body;
  const userId = (req as any).user?.userId;
  
  if (typeof postData === 'string') {
    try {
      postData = JSON.parse(postData);
    } catch (e) {
      // Handle parsing error if necessary
    }
  }

  try {
    let uploadedImageURL = postData?.imageURL;
    let uploadedVideoURL = postData?.videoURL;
    
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      const uploadRes = await cloudinary.uploader.upload(dataURI, {
        resource_type: 'auto',
      });
      if (postData?.postType === 'video' || req.file.mimetype.startsWith('video/')) {
        uploadedVideoURL = uploadRes.secure_url;
      } else {
        uploadedImageURL = uploadRes.secure_url;
      }
    }

    let userDoc = null;
    if (userId) {
      userDoc = await User.findById(userId);
    }

    const newPost = new Post({
      communityId,
      communityImageURL: communityImageURL || "",
      creatorId: userId,
      creatorUsername: username,
      creatorPhotoURL: userDoc?.photoURL,
      title: postData?.title,
      body: postData?.body,
      postType: postData?.postType || 'text',
      numberOfComments: 0,
      voteStatus: 0,
      imageURL: uploadedImageURL,
      videoURL: uploadedVideoURL,
      linkURL: postData?.linkURL
    });
    await newPost.save();
    const result = { 
      ...newPost.toObject(), 
      id: newPost._id,
      createTime: newPost.createdAt,
      creatorPhotoURL: newPost.creatorPhotoURL
    };
    res.status(201).json(result);
  } catch (error) {
    console.error("Create Post Error: ", error);
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getPosts = async (req: Request, res: Response) => {
  const { communityId, sort } = req.query;
  try {
    let query = {};
    if (communityId) query = { communityId };
    
    let sortObj: any = { createdAt: -1 };
    if (sort === 'popular') {
      sortObj = { voteStatus: -1, numberOfComments: -1, createdAt: -1 };
    }

    const posts = await Post.find(query).sort(sortObj);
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

export const getPostById = async (req: Request, res: Response) => {
  const { postId } = req.params;
  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const result = { 
      ...post.toObject(), 
      id: post._id,
      createTime: post.createdAt,
      creatorPhotoURL: post.creatorPhotoURL
    };
    res.status(200).json(result);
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

    const user = await User.findById(userId);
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
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const postIds = user.savedPosts.map(sp => sp.postId);
    const posts = await Post.find({ _id: { $in: postIds } });

    // Return in reverse chronological order based on when they were saved
    const sortedPosts = user.savedPosts.reverse().map(sp => {
      const p = posts.find(p => p._id.toString() === sp.postId);
      if (p) {
        return {
          ...p.toObject(),
          id: p._id,
          createTime: p.createdAt,
          creatorPhotoURL: p.creatorPhotoURL
        };
      }
      return null;
    }).filter(p => p !== null);

    res.status(200).json(sortedPosts);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getPostVotes = async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user.postVotes);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getCommunityPostVotes = async (req: Request, res: Response) => {
  const { userId, communityId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const votes = user.postVotes.filter(v => v.communityId === communityId);
    res.status(200).json(votes);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getFollowingPosts = async (req: Request, res: Response) => {
  const userId = (req as any).user?.userId;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const communityIds = user.communitySnippets.map(s => s.communityId);
    
    // Find latest 5 posts from joined communities
    const posts = await Post.find({ communityId: { $in: communityIds } })
      .sort({ createdAt: -1 })
      .limit(5);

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
