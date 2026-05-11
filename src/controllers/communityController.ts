import { Request, Response } from 'express';
import Community from '../models/Community';
import User from '../models/User';

export const createCommunity = async (req: Request, res: Response) => {
  const { communityName, communityType, userId } = req.body;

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

    // Update user snippets (Assuming user exists or create if not)
    await User.findOneAndUpdate(
      { uid: userId },
      {
        $push: {
          communitySnippets: {
            communityId: communityName,
            isAdmin: true
          }
        }
      },
      { upsert: true }
    );

    res.status(201).json(newCommunity);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getCommunities = async (req: Request, res: Response) => {
  try {
    const communities = await Community.find();
    res.status(200).json(communities);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const getCommunityData = async (req: Request, res: Response) => {
  const { communityName } = req.params;
  try {
    const community = await Community.findOne({ name: communityName });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }
    res.status(200).json(community);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const joinCommunity = async (req: Request, res: Response) => {
  const { communityId, userId } = req.body;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    community.numberOfMembers += 1;
    await community.save();

    await User.findOneAndUpdate(
      { uid: userId },
      {
        $push: {
          communitySnippets: {
            communityId: communityId,
            isAdmin: false
          }
        }
      }
    );

    res.status(200).json({ message: 'Joined community successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

export const leaveCommunity = async (req: Request, res: Response) => {
  const { communityId, userId } = req.body;
  try {
    const community = await Community.findOne({ name: communityId });
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    community.numberOfMembers -= 1;
    await community.save();

    await User.findOneAndUpdate(
      { uid: userId },
      {
        $pull: {
          communitySnippets: { communityId: communityId }
        }
      }
    );

    res.status(200).json({ message: 'Left community successfully' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
