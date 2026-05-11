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
  removeCommunityMember 
} from '../controllers/communityController';

const router = express.Router();

router.post('/create', createCommunity);
router.get('/all', getCommunities);
router.get('/:communityName', getCommunityData);
router.post('/join', joinCommunity);
router.post('/leave', leaveCommunity);
router.post('/addAdmin', addCommunityAdmin);
router.post('/removeAdmin', removeCommunityAdmin);
router.delete('/:communityId', deleteCommunity);
router.get('/:communityId/admins', fetchCommunityAdmins);
router.get('/:communityId/members', fetchCommunityMembers);
router.get('/search/users', searchUsersByEmail);
router.post('/updatePrivacy', updateCommunityPrivacy);
router.post('/updateImage', updateCommunityImage);
router.post('/removeMember', removeCommunityMember);

export default router;
