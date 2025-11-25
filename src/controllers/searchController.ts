import { Request, Response } from 'express';
import { searchAll } from '../services/searchService';

export const search = async (req: Request, res: Response) => {
    const { q } = req.query;

    if (!q) {
        return res.status(400).json({ message: 'Search query is required' });
    }

    try {
        const results = await searchAll(q as string);
        res.json(results);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
