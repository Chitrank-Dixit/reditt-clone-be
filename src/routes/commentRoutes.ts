import express from 'express';
import { createComment, getComments, updateComment, deleteComment } from '../controllers/commentController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.route('/')
    .post(protect, createComment);

router.route('/post/:postId')
    .get(getComments);

router.route('/:id')
    .put(protect, updateComment)
    .delete(protect, deleteComment);

export default router;
