import express from 'express';
import { 
  createPost, 
  getPosts, 
  getPostById, 
  deletePost, 
  handlePostVote,
  savePost,
  unsavePost,
  getSavedPosts,
  getPostVotes,
  getCommunityPostVotes,
  getFollowingPosts
} from '../controllers/postController';

import { authenticateToken } from '../middlewares/auth';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

/**
 * @swagger
 * /api/posts/create:
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               communityId:
 *                 type: string
 *               communityImageURL:
 *                 type: string
 *               postData:
 *                 type: object
 *                 properties:
 *                   title:
 *                     type: string
 *                   body:
 *                     type: string
 *               userId:
 *                 type: string
 *               username:
 *                 type: string
 *               selectedFile:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Post created
 */
router.post('/create', authenticateToken, upload.single('file'), createPost);

/**
 * @swagger
 * /api/posts/all:
 *   get:
 *     summary: Get all posts or posts by community
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: communityId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of posts
 */
router.get('/all', getPosts);

/**
 * @swagger
 * /api/posts/following:
 *   get:
 *     summary: Get recent posts from communities the user is following
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of posts
 *       401:
 *         description: Unauthorized
 */
router.get('/following', authenticateToken, getFollowingPosts);

/**
 * @swagger
 * /api/posts/{postId}:
 *   get:
 *     summary: Get post by ID
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Post data
 *       404:
 *         description: Post not found
 */
router.get('/:postId', getPostById);

/**
 * @swagger
 * /api/posts/{postId}:
 *   delete:
 *     summary: Delete post
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Post deleted
 */
router.delete('/:postId', authenticateToken, deletePost);

/**
 * @swagger
 * /api/posts/vote:
 *   post:
 *     summary: Vote on a post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               postId:
 *                 type: string
 *               userId:
 *                 type: string
 *               voteValue:
 *                 type: number
 *               communityId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vote successful
 */
router.post('/vote', authenticateToken, handlePostVote);

/**
 * @swagger
 * /api/posts/save:
 *   post:
 *     summary: Save a post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               postId:
 *                 type: string
 *               communityId:
 *                 type: string
 *               postTitle:
 *                 type: string
 *               communityImageURL:
 *                 type: string
 *     responses:
 *       200:
 *         description: Post saved
 */
router.post('/save', authenticateToken, savePost);

/**
 * @swagger
 * /api/posts/unsave:
 *   post:
 *     summary: Unsave a post
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               postId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Post unsaved
 */
router.post('/unsave', authenticateToken, unsavePost);

/**
 * @swagger
 * /api/posts/saved/{userId}:
 *   get:
 *     summary: Get saved posts for a user
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of saved posts
 */
router.get('/saved/:userId', getSavedPosts);

/**
 * @swagger
 * /api/posts/votes/{userId}:
 *   get:
 *     summary: Get post votes for a user
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of post votes
 */
router.get('/votes/:userId', getPostVotes);

/**
 * @swagger
 * /api/posts/votes/{userId}/{communityId}:
 *   get:
 *     summary: Get community-specific post votes for a user
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: communityId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of community post votes
 */
router.get('/votes/:userId/:communityId', getCommunityPostVotes);

export default router;
