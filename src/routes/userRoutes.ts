import express from 'express';
import { 
  getUserProfile, 
  updateProfileImage, 
  deleteProfileImage, 
  updateDisplayName,
  getUserCommunities,
  updateUserSettings,
  getUserProfileByUsername,
  getUserPosts,
  getUserComments
} from '../controllers/userController';

import { authenticateToken } from '../middlewares/auth';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

/**
 * @swagger
 * /api/users/{userId}:
 *   get:
 *     summary: Get user profile
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User profile data
 *       404:
 *         description: User not found
 */
router.get('/:userId', getUserProfile);

/**
 * @swagger
 * /api/users/{userId}/communities:
 *   get:
 *     summary: Get user joined communities
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of community snippets
 *       404:
 *         description: User not found
 */
router.get('/:userId/communities', getUserCommunities);

/**
 * @swagger
 * /api/users/updateImage:
 *   post:
 *     summary: Update user profile image
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               imageURL:
 *                 type: string
 *     responses:
 *       200:
 *         description: Image updated
 */
router.post('/updateImage', authenticateToken, upload.single('image'), updateProfileImage);

/**
 * @swagger
 * /api/users/deleteImage/{userId}:
 *   delete:
 *     summary: Delete user profile image
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image deleted
 */
router.delete('/deleteImage/:userId', authenticateToken, deleteProfileImage);

/**
 * @swagger
 * /api/users/updateDisplayName:
 *   post:
 *     summary: Update user display name
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               newDisplayName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Display name updated
 */
router.post('/updateDisplayName', authenticateToken, updateDisplayName);

/**
 * @swagger
 * /api/users/updateSettings:
 *   post:
 *     summary: Update user settings
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               settings:
 *                 type: object
 *     responses:
 *       200:
 *         description: Settings updated
 */
router.post('/updateSettings', authenticateToken, updateUserSettings);

router.get('/profile/:username', getUserProfileByUsername);
router.get('/profile/:username/posts', getUserPosts);
router.get('/profile/:username/comments', getUserComments);

export default router;
