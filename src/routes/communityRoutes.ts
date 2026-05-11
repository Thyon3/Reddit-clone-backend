import express from 'express';
import { 
  createCommunity, 
  getCommunities, 
  getCommunityData, 
  joinCommunity, 
  leaveCommunity 
} from '../controllers/communityController';

const router = express.Router();

router.post('/create', createCommunity);
router.get('/all', getCommunities);
router.get('/:communityName', getCommunityData);
router.post('/join', joinCommunity);
router.post('/leave', leaveCommunity);

export default router;
