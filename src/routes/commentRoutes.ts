import express from 'express';
import { 
  createComment, 
  getComments, 
  deleteComment 
} from '../controllers/commentController';

const router = express.Router();

router.post('/create', createComment);
router.get('/:postId', getComments);
router.delete('/:commentId', deleteComment);

export default router;
