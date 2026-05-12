import express from 'express';
import { 
  createCommunity, 
  getCommunities, 
  getCommunityData, 
  joinCommunity, 
  leaveCommunity,
  addCommunityAdmin,
  removeCommunityAdmin,
  deleteCommunity,
  fetchCommunityAdmins,
  fetchCommunityMembers,
  searchUsersByEmail,
  updateCommunityPrivacy,
  updateCommunityImage,
  updateCommunityProfile,
  removeCommunityMember 
} from '../controllers/communityController';
import { authenticateToken } from '../middlewares/auth';

const router = express.Router();

/**
 * @swagger
 * /api/communities/create:
 *   post:
 *     summary: Create a new community
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityName:
 *                 type: string
 *               communityType:
 *                 type: string
 *               userId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Community created
 *       400:
 *         description: Community already exists
 */
router.post('/create', authenticateToken, createCommunity);

/**
 * @swagger
 * /api/communities/all:
 *   get:
 *     summary: Get all communities
 *     tags: [Communities]
 *     responses:
 *       200:
 *         description: List of communities
 */
router.get('/all', getCommunities);

/**
 * @swagger
 * /api/communities/{communityName}:
 *   get:
 *     summary: Get community data by name
 *     tags: [Communities]
 *     parameters:
 *       - in: path
 *         name: communityName
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Community data
 *       404:
 *         description: Community not found
 */
router.get('/:communityName', getCommunityData);

/**
 * @swagger
 * /api/communities/join:
 *   post:
 *     summary: Join a community
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Joined successfully
 */
router.post('/join', authenticateToken, joinCommunity);

/**
 * @swagger
 * /api/communities/leave:
 *   post:
 *     summary: Leave a community
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               userId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Left successfully
 */
router.post('/leave', authenticateToken, leaveCommunity);

/**
 * @swagger
 * /api/communities/addAdmin:
 *   post:
 *     summary: Add admin to community
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               adminId:
 *                 type: string
 *               addedById:
 *                 type: string
 *     responses:
 *       200:
 *         description: Admin added successfully
 *       403:
 *         description: Unauthorized
 */
router.post('/addAdmin', authenticateToken, addCommunityAdmin);

/**
 * @swagger
 * /api/communities/removeAdmin:
 *   post:
 *     summary: Remove admin from community
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               adminId:
 *                 type: string
 *               removedById:
 *                 type: string
 *     responses:
 *       200:
 *         description: Admin removed successfully
 *       403:
 *         description: Unauthorized
 */
router.post('/removeAdmin', authenticateToken, removeCommunityAdmin);

/**
 * @swagger
 * /api/communities/{communityId}:
 *   delete:
 *     summary: Delete community
 *     tags: [Communities]
 *     parameters:
 *       - in: path
 *         name: communityId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Community deleted
 *       404:
 *         description: Community not found
 */
router.delete('/:communityId', authenticateToken, deleteCommunity);

/**
 * @swagger
 * /api/communities/{communityId}/admins:
 *   get:
 *     summary: Get community admins
 *     tags: [Communities]
 *     parameters:
 *       - in: path
 *         name: communityId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of admins
 */
router.get('/:communityId/admins', fetchCommunityAdmins);

/**
 * @swagger
 * /api/communities/{communityId}/members:
 *   get:
 *     summary: Get community members
 *     tags: [Communities]
 *     parameters:
 *       - in: path
 *         name: communityId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of members
 */
router.get('/:communityId/members', fetchCommunityMembers);

/**
 * @swagger
 * /api/communities/search/users:
 *   get:
 *     summary: Search users by email
 *     tags: [Communities]
 *     parameters:
 *       - in: query
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/search/users', searchUsersByEmail);

/**
 * @swagger
 * /api/communities/updatePrivacy:
 *   post:
 *     summary: Update community privacy
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               isPrivate:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Privacy updated
 */
router.post('/updatePrivacy', authenticateToken, updateCommunityPrivacy);

/**
 * @swagger
 * /api/communities/updateImage:
 *   post:
 *     summary: Update community image
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               imageURL:
 *                 type: string
 *     responses:
 *       200:
 *         description: Image updated
 */
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

/**
 * @swagger
 * /api/communities/updateProfile:
 *   post:
 *     summary: Update community profile (image, banner, description)
 *     tags: [Communities]
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.post('/updateProfile', authenticateToken, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'banner', maxCount: 1 }]), updateCommunityProfile);

/**
 * @swagger
 * /api/communities/updateImage:
 *   post:
 *     summary: Remove member from community
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               memberId:
 *                 type: string
 *               removedById:
 *                 type: string
 *     responses:
 *       200:
 *         description: Member removed
 */
router.post('/removeMember', authenticateToken, removeCommunityMember);

export default router;
