import express from 'express';
import { followUser, unfollowUser, blockUser, unblockUser } from '../controllers/userController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.put('/follow/:id', protect, followUser);
router.put('/unfollow/:id', protect, unfollowUser);
router.put('/block/:id', protect, blockUser);
router.put('/unblock/:id', protect, unblockUser);

export default router;
