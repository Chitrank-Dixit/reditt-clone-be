import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

export const followUser = async (req: AuthRequest, res: Response) => {
    try {
        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToFollow || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (userToFollow._id.toString() === currentUser._id.toString()) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }

        if (currentUser.following.includes(userToFollow._id)) {
            return res.status(400).json({ message: 'You are already following this user' });
        }

        currentUser.following.push(userToFollow._id);
        userToFollow.followers.push(currentUser._id);

        await currentUser.save();
        await userToFollow.save();

        res.json({ message: 'User followed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const unfollowUser = async (req: AuthRequest, res: Response) => {
    try {
        const userToUnfollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToUnfollow || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!currentUser.following.includes(userToUnfollow._id)) {
            return res.status(400).json({ message: 'You are not following this user' });
        }

        currentUser.following = currentUser.following.filter(
            (id) => id.toString() !== userToUnfollow._id.toString()
        );
        userToUnfollow.followers = userToUnfollow.followers.filter(
            (id) => id.toString() !== currentUser._id.toString()
        );

        await currentUser.save();
        await userToUnfollow.save();

        res.json({ message: 'User unfollowed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const blockUser = async (req: AuthRequest, res: Response) => {
    try {
        const userToBlock = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToBlock || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (userToBlock._id.toString() === currentUser._id.toString()) {
            return res.status(400).json({ message: 'You cannot block yourself' });
        }

        if (currentUser.blockedUsers.includes(userToBlock._id)) {
            return res.status(400).json({ message: 'You have already blocked this user' });
        }

        currentUser.blockedUsers.push(userToBlock._id);
        await currentUser.save();

        res.json({ message: 'User blocked' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const unblockUser = async (req: AuthRequest, res: Response) => {
    try {
        const userToUnblock = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToUnblock || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!currentUser.blockedUsers.includes(userToUnblock._id)) {
            return res.status(400).json({ message: 'You have not blocked this user' });
        }

        currentUser.blockedUsers = currentUser.blockedUsers.filter(
            (id) => id.toString() !== userToUnblock._id.toString()
        );
        await currentUser.save();

        res.json({ message: 'User unblocked' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
