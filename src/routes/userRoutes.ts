import express from 'express';
import { 
  getUserProfile, 
  updateProfileImage, 
  deleteProfileImage, 
  updateDisplayName 
} from '../controllers/userController';

import { authenticateToken } from '../middlewares/auth';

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
router.post('/updateImage', authenticateToken, updateProfileImage);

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

export default router;
