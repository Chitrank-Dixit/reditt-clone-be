import { Request, Response, NextFunction } from 'express';
import passport from 'passport';
import User from '../models/User';

import { indexUser } from '../services/searchService';

export const signup = async (req: Request, res: Response) => {
    const { username, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ username, email, password });
        await indexUser(user);

        req.login(user, (err) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }
            res.status(201).json(user);
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const login = (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
        if (err) return next(err);
        if (!user) return res.status(400).json({ message: info.message });

        req.login(user, (err) => {
            if (err) return next(err);
            res.json(user);
        });
    })(req, res, next);
};

export const logout = (req: Request, res: Response, next: NextFunction) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.json({ message: 'Logged out successfully' });
    });
};

export const googleAuth = passport.authenticate('google', { scope: ['profile', 'email'] });

export const googleCallback = (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate('google', { failureRedirect: '/login' }, async (err, user) => {
        if (err) return next(err);
        if (!user) return res.redirect('/login');

        await indexUser(user); // Ensure user is indexed (idempotent-ish)

        req.login(user, (err) => {
            if (err) return next(err);
            res.redirect('http://localhost:3000'); // Redirect to frontend
        });
    })(req, res, next);
};

export const getMe = (req: Request, res: Response) => {
    res.json(req.user);
};
