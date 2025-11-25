"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unblockUser = exports.blockUser = exports.unfollowUser = exports.followUser = void 0;
const User_1 = __importDefault(require("../models/User"));
const followUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userToFollow = yield User_1.default.findById(req.params.id);
        const currentUser = yield User_1.default.findById(req.user._id);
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
        yield currentUser.save();
        yield userToFollow.save();
        res.json({ message: 'User followed' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.followUser = followUser;
const unfollowUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userToUnfollow = yield User_1.default.findById(req.params.id);
        const currentUser = yield User_1.default.findById(req.user._id);
        if (!userToUnfollow || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (!currentUser.following.includes(userToUnfollow._id)) {
            return res.status(400).json({ message: 'You are not following this user' });
        }
        currentUser.following = currentUser.following.filter((id) => id.toString() !== userToUnfollow._id.toString());
        userToUnfollow.followers = userToUnfollow.followers.filter((id) => id.toString() !== currentUser._id.toString());
        yield currentUser.save();
        yield userToUnfollow.save();
        res.json({ message: 'User unfollowed' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.unfollowUser = unfollowUser;
const blockUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userToBlock = yield User_1.default.findById(req.params.id);
        const currentUser = yield User_1.default.findById(req.user._id);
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
        yield currentUser.save();
        res.json({ message: 'User blocked' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.blockUser = blockUser;
const unblockUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userToUnblock = yield User_1.default.findById(req.params.id);
        const currentUser = yield User_1.default.findById(req.user._id);
        if (!userToUnblock || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (!currentUser.blockedUsers.includes(userToUnblock._id)) {
            return res.status(400).json({ message: 'You have not blocked this user' });
        }
        currentUser.blockedUsers = currentUser.blockedUsers.filter((id) => id.toString() !== userToUnblock._id.toString());
        yield currentUser.save();
        res.json({ message: 'User unblocked' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.unblockUser = unblockUser;
