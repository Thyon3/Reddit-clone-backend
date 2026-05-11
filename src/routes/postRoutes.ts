import express from 'express';
import { 
  createPost, 
  getPosts, 
  getPostById, 
  deletePost, 
  votePost 
} from '../controllers/postController';

const router = express.Router();

router.post('/create', createPost);
router.get('/all', getPosts);
router.get('/:postId', getPostById);
router.delete('/:postId', deletePost);
router.post('/vote', votePost);

export default router;
