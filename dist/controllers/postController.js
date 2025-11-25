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
exports.deletePost = exports.updatePost = exports.getPost = exports.getPosts = exports.createPost = void 0;
const Post_1 = __importDefault(require("../models/Post"));
const Subreddit_1 = __importDefault(require("../models/Subreddit"));
const searchService_1 = require("../services/searchService");
const createPost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { title, content, subredditId } = req.body;
    try {
        const subreddit = yield Subreddit_1.default.findById(subredditId);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }
        const post = yield Post_1.default.create({
            title,
            content,
            author: req.user._id,
            subreddit: subredditId,
        });
        yield (0, searchService_1.indexPost)(post);
        res.status(201).json(post);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.createPost = createPost;
const getPosts = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const posts = yield Post_1.default.find().populate('author', 'username').populate('subreddit', 'name');
        res.json(posts);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getPosts = getPosts;
const getPost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const post = yield Post_1.default.findById(req.params.id).populate('author', 'username').populate('subreddit', 'name');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.json(post);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getPost = getPost;
const updatePost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const post = yield Post_1.default.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        post.title = req.body.title || post.title;
        post.content = req.body.content || post.content;
        const updatedPost = yield post.save();
        yield (0, searchService_1.indexPost)(updatedPost);
        res.json(updatedPost);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.updatePost = updatePost;
const deletePost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const post = yield Post_1.default.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        yield post.deleteOne();
        yield (0, searchService_1.removePost)(req.params.id);
        res.json({ message: 'Post removed' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.deletePost = deletePost;
