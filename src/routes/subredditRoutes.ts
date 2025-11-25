import express from 'express';
import { createSubreddit, getSubreddits, getSubreddit, updateSubreddit, deleteSubreddit } from '../controllers/subredditController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.route('/')
    .post(protect, createSubreddit)
    .get(getSubreddits);

router.route('/:id')
    .get(getSubreddit)
    .put(protect, updateSubreddit)
    .delete(protect, deleteSubreddit);

export default router;
