import express from 'express';
import { 
  getUserProfile, 
  updateProfileImage, 
  deleteProfileImage, 
  updateDisplayName 
} from '../controllers/userController';

const router = express.Router();

router.get('/:userId', getUserProfile);
router.post('/updateImage', updateProfileImage);
router.delete('/deleteImage/:userId', deleteProfileImage);
router.post('/updateDisplayName', updateDisplayName);

export default router;
