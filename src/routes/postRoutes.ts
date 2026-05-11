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
  getCommunityPostVotes
} from '../controllers/postController';

const router = express.Router();

router.post('/create', createPost);
router.get('/all', getPosts);
router.get('/:postId', getPostById);
router.delete('/:postId', deletePost);
router.post('/vote', handlePostVote);
router.post('/save', savePost);
router.post('/unsave', unsavePost);
router.get('/saved/:userId', getSavedPosts);
router.get('/votes/:userId', getPostVotes);
router.get('/votes/:userId/:communityId', getCommunityPostVotes);

export default router;
