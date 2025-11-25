import express from 'express';
import { createPost, getPosts, getPost, updatePost, deletePost } from '../controllers/postController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.route('/')
    .post(protect, createPost)
    .get(getPosts);

router.route('/:id')
    .get(getPost)
    .put(protect, updatePost)
    .delete(protect, deletePost);

export default router;
