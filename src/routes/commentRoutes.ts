import express from 'express';
import { 
  createComment, 
  getComments, 
  deleteComment 
} from '../controllers/commentController';

import { authenticateToken } from '../middlewares/auth';

const router = express.Router();

/**
 * @swagger
 * /api/comments/create:
 *   post:
 *     summary: Create a new comment
 *     tags: [Comments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               creatorId:
 *                 type: string
 *               creatorDisplayText:
 *                 type: string
 *               communityId:
 *                 type: string
 *               postId:
 *                 type: string
 *               postTitle:
 *                 type: string
 *               text:
 *                 type: string
 *               parentId:
 *                 type: string
 *               depth:
 *                 type: number
 *     responses:
 *       201:
 *         description: Comment created
 */
router.post('/create', authenticateToken, createComment);

/**
 * @swagger
 * /api/comments/{postId}:
 *   get:
 *     summary: Get comments for a post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of comments
 */
router.get('/:postId', getComments);

/**
 * @swagger
 * /api/comments/{commentId}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment deleted
 */
router.delete('/:commentId', authenticateToken, deleteComment);

export default router;
