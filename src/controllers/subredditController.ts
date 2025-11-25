import { Request, Response } from 'express';
import Subreddit from '../models/Subreddit';
import { AuthRequest } from '../middleware/auth';

import { indexSubreddit, removeSubreddit } from '../services/searchService';

export const createSubreddit = async (req: AuthRequest, res: Response) => {
    const { name, description } = req.body;

    try {
        const existingSubreddit = await Subreddit.findOne({ name });
        if (existingSubreddit) {
            return res.status(400).json({ message: 'Subreddit already exists' });
        }

        const subreddit = await Subreddit.create({
            name,
            description,
            creator: req.user._id,
            members: [req.user._id],
        });

        await indexSubreddit(subreddit);
        res.status(201).json(subreddit);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getSubreddits = async (req: Request, res: Response) => {
    try {
        const subreddits = await Subreddit.find();
        res.json(subreddits);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getSubreddit = async (req: Request, res: Response) => {
    try {
        const subreddit = await Subreddit.findById(req.params.id);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }
        res.json(subreddit);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateSubreddit = async (req: AuthRequest, res: Response) => {
    try {
        const subreddit = await Subreddit.findById(req.params.id);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }

        if (subreddit.creator.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        subreddit.description = req.body.description || subreddit.description;
        const updatedSubreddit = await subreddit.save();

        await indexSubreddit(updatedSubreddit);
        res.json(updatedSubreddit);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteSubreddit = async (req: AuthRequest, res: Response) => {
    try {
        const subreddit = await Subreddit.findById(req.params.id);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }

        if (subreddit.creator.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await subreddit.deleteOne();
        await removeSubreddit(req.params.id);
        res.json({ message: 'Subreddit removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
