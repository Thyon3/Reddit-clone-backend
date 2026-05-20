import { Request, Response } from 'express';
import Community from '../models/Community';
import User from '../models/User';
import Post from '../models/Post';
import Comment from '../models/Comment';

export const createCommunity = async (req: Request, res: Response) => {
  const { communityName, communityType } = req.body;
  const userId = (req as any).user?.userId;
  try {
    const existingCommunity = await Community.findOne({ name: communityName });
    if (existingCommunity) {
      return res.status(400).json({ message: `Sorry, /r/${communityName} is taken. Try another.` });
    }
    const newCommunity = new Community({
      name: communityName,
      creatorId: userId,
      numberOfMembers: 1,
      privacyType: communityType,
      adminIds: [userId]
    });
    await newCommunity.save();
    await User.findByIdAndUpdate(
      userId,
      { $push: { communitySnippets: { communityId: communityName, isAdmin: true } } },
      { upsert: true }
    );
    res.status(201).json(newCommunity);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getCommunities = async (req: Request, res: Response) => {
  const { search } = req.query;
  try {
    let query = {};
    if (search) {
      query = { name: { $regex: new RegExp(search as string, 'i') } };
    }
    const communities = await Community.find(query);
    // Always expose community name as `id` for consistent frontend usage.
    // All join/leave/snippet operations use name as the identifier.
    const result = communities.map((c) => ({
      ...c.toObject(),
      id: c.name,
    }));
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getCommunityData = async (req: Request, res: Response) => {
  const communityName = req.params.communityName as string;
  try {
    const escapedName = communityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const community = await Community.findOne({ 
      name: { $regex: new RegExp(`^${escapedName}$`, 'i') } 
    });
    if (!community) return res.status(404).json({ message: 'Community not found' });
    const result = { ...community.toObject(), id: community.name };
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const joinCommunity = async (req: Request, res: Response) => {
  const { communityId } = req.body; // communityId is the community NAME
  const userId = (req as any).user?.userId;
  try {
    // Try by name first, fall back to _id for robustness
    let community = await Community.findOne({ name: communityId });
    if (!community) {
      community = await Community.findById(communityId).catch(() => null);
    }
    if (!community) return res.status(404).json({ message: 'Community not found' });

    // Prevent duplicate memberships
    const user = await User.findById(userId);
    if (user?.communitySnippets.some((s) => s.communityId === community!.name)) {
      return res.status(400).json({ message: 'Already a member' });
    }

    community.numberOfMembers += 1;
    await community.save();
    const snippet = { communityId: community.name, isAdmin: false, imageURL: community.imageURL || '' };
    await User.findByIdAndUpdate(userId, { $push: { communitySnippets: snippet } });
    res.status(200).json(snippet);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const leaveCommunity = async (req: Request, res: Response) => {
  const { communityId } = req.body; // communityId is the community NAME
  const userId = (req as any).user?.userId;
  try {
    let community = await Community.findOne({ name: communityId });
    if (!community) {
      community = await Community.findById(communityId).catch(() => null);
    }
    if (!community) return res.status(404).json({ message: 'Community not found' });
    community.numberOfMembers = Math.max(0, community.numberOfMembers - 1);
    await community.save();
    await User.findByIdAndUpdate(
      userId,
      { $pull: { communitySnippets: { communityId: community.name } } }
    );
    res.status(200).json({ message: 'Left community successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const addCommunityAdmin = async (req: Request, res: Response) => {
  const { communityId, userId, communityImageURL } = req.body;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) return res.status(404).json({ message: 'Community not found' });
    
    if (!community.adminIds.includes(userId)) {
      community.adminIds.push(userId);
    }

    const user = await User.findById(userId);
    if (user) {
      const snippet = user.communitySnippets.find(s => s.communityId === communityId);
      if (snippet) {
        snippet.isAdmin = true;
      } else {
        user.communitySnippets.push({ communityId, isAdmin: true, imageURL: communityImageURL });
        community.numberOfMembers += 1;
      }
      await user.save();
    }
    await community.save();
    res.status(200).json({ message: 'Admin added successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const removeCommunityAdmin = async (req: Request, res: Response) => {
  const { communityId, userId } = req.body;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) return res.status(404).json({ message: 'Community not found' });
    
    community.adminIds = community.adminIds.filter(id => id !== userId);
    await community.save();

    await User.findOneAndUpdate(
      { _id: userId, 'communitySnippets.communityId': communityId },
      { $set: { 'communitySnippets.$.isAdmin': false } }
    );

    res.status(200).json({ message: 'Admin removed successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const deleteCommunity = async (req: Request, res: Response) => {
  const { communityId } = req.params;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) return res.status(404).json({ message: 'Community not found' });

    // Cascading delete
    await Post.deleteMany({ communityId });
    await Comment.deleteMany({ communityId });
    await User.updateMany(
      {},
      { $pull: { communitySnippets: { communityId } } }
    );
    await Community.deleteOne({ name: communityId });

    res.status(200).json({ message: 'Community and all associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const fetchCommunityAdmins = async (req: Request, res: Response) => {
  const { communityId } = req.params;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) return res.status(404).json({ message: 'Community not found' });
    
    const admins = await User.find({ _id: { $in: community.adminIds } });
    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const fetchCommunityMembers = async (req: Request, res: Response) => {
  const { communityId } = req.params;
  try {
    const members = await User.find({ 'communitySnippets.communityId': communityId });
    res.status(200).json(members);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const searchUsersByEmail = async (req: Request, res: Response) => {
  const { emailQuery } = req.query;
  try {
    if (!emailQuery || (emailQuery as string).length < 3) return res.status(200).json([]);
    const users = await User.find({ email: new RegExp(`^${emailQuery}`, 'i') }).limit(5);
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const updateCommunityPrivacy = async (req: Request, res: Response) => {
  const { communityId, privacyType } = req.body;
  try {
    const community = await Community.findOneAndUpdate(
      { name: communityId },
      { privacyType },
      { new: true }
    );
    if (!community) return res.status(404).json({ message: 'Community not found' });
    res.status(200).json(community);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

import cloudinary from '../config/cloudinary';

export const updateCommunityImage = async (req: Request, res: Response) => {
  const { communityId, imageURL } = req.body;
  try {
    const community = await Community.findOneAndUpdate(
      { name: communityId },
      { imageURL },
      { new: true }
    );
    if (!community) return res.status(404).json({ message: 'Community not found' });
    
    // Also update snippets in all users
    await User.updateMany(
      { 'communitySnippets.communityId': communityId },
      { $set: { 'communitySnippets.$.imageURL': imageURL } }
    );

    res.status(200).json(community);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const updateCommunityProfile = async (req: Request, res: Response) => {
  const { communityId, description, deleteImage, deleteBanner } = req.body;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) return res.status(404).json({ message: 'Community not found' });

    const originalImageURL = community.imageURL;
    let updatedImageURL = deleteImage === 'true' ? '' : community.imageURL;
    let updatedBannerURL = deleteBanner === 'true' ? '' : community.bannerURL;

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    if (files && files.image && files.image[0]) {
      const b64 = Buffer.from(files.image[0].buffer).toString('base64');
      const dataURI = `data:${files.image[0].mimetype};base64,${b64}`;
      const uploadRes = await cloudinary.uploader.upload(dataURI, { resource_type: 'image' });
      updatedImageURL = uploadRes.secure_url;
    }
    
    if (files && files.banner && files.banner[0]) {
      const b64 = Buffer.from(files.banner[0].buffer).toString('base64');
      const dataURI = `data:${files.banner[0].mimetype};base64,${b64}`;
      const uploadRes = await cloudinary.uploader.upload(dataURI, { resource_type: 'image' });
      updatedBannerURL = uploadRes.secure_url;
    }

    if (description !== undefined) {
      community.description = description;
    }
    community.imageURL = updatedImageURL;
    community.bannerURL = updatedBannerURL;
    
    await community.save();

    if (updatedImageURL !== originalImageURL) {
      await User.updateMany(
        { 'communitySnippets.communityId': communityId },
        { $set: { 'communitySnippets.$.imageURL': updatedImageURL } }
      );
    }

    res.status(200).json(community);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const removeCommunityMember = async (req: Request, res: Response) => {
  const { communityId, memberId } = req.body;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) return res.status(404).json({ message: 'Community not found' });
    community.numberOfMembers -= 1;
    await community.save();
    await User.findByIdAndUpdate(
      memberId,
      { $pull: { communitySnippets: { communityId: communityId } } }
    );
    res.status(200).json({ message: 'Member removed successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
