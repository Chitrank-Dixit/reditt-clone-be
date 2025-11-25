import { Request, Response } from 'express';
import Post from '../models/Post';
import Subreddit from '../models/Subreddit';
import { AuthRequest } from '../middleware/auth';

import { indexPost, removePost } from '../services/searchService';

export const createPost = async (req: AuthRequest, res: Response) => {
    const { title, content, subredditId } = req.body;

    try {
        const subreddit = await Subreddit.findById(subredditId);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }

        const post = await Post.create({
            title,
            content,
            author: req.user._id,
            subreddit: subredditId,
        });

        await indexPost(post);
        res.status(201).json(post);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getPosts = async (req: Request, res: Response) => {
    try {
        const posts = await Post.find().populate('author', 'username').populate('subreddit', 'name');
        res.json(posts);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getPost = async (req: Request, res: Response) => {
    try {
        const post = await Post.findById(req.params.id).populate('author', 'username').populate('subreddit', 'name');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.json(post);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updatePost = async (req: AuthRequest, res: Response) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        post.title = req.body.title || post.title;
        post.content = req.body.content || post.content;
        const updatedPost = await post.save();

        await indexPost(updatedPost);
        res.json(updatedPost);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await post.deleteOne();
        await removePost(req.params.id);
        res.json({ message: 'Post removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
