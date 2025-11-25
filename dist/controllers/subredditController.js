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
exports.deleteSubreddit = exports.updateSubreddit = exports.getSubreddit = exports.getSubreddits = exports.createSubreddit = void 0;
const Subreddit_1 = __importDefault(require("../models/Subreddit"));
const searchService_1 = require("../services/searchService");
const createSubreddit = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description } = req.body;
    try {
        const existingSubreddit = yield Subreddit_1.default.findOne({ name });
        if (existingSubreddit) {
            return res.status(400).json({ message: 'Subreddit already exists' });
        }
        const subreddit = yield Subreddit_1.default.create({
            name,
            description,
            creator: req.user._id,
            members: [req.user._id],
        });
        yield (0, searchService_1.indexSubreddit)(subreddit);
        res.status(201).json(subreddit);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.createSubreddit = createSubreddit;
const getSubreddits = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const subreddits = yield Subreddit_1.default.find();
        res.json(subreddits);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getSubreddits = getSubreddits;
const getSubreddit = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const subreddit = yield Subreddit_1.default.findById(req.params.id);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }
        res.json(subreddit);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getSubreddit = getSubreddit;
const updateSubreddit = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const subreddit = yield Subreddit_1.default.findById(req.params.id);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }
        if (subreddit.creator.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        subreddit.description = req.body.description || subreddit.description;
        const updatedSubreddit = yield subreddit.save();
        yield (0, searchService_1.indexSubreddit)(updatedSubreddit);
        res.json(updatedSubreddit);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.updateSubreddit = updateSubreddit;
const deleteSubreddit = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const subreddit = yield Subreddit_1.default.findById(req.params.id);
        if (!subreddit) {
            return res.status(404).json({ message: 'Subreddit not found' });
        }
        if (subreddit.creator.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        yield subreddit.deleteOne();
        yield (0, searchService_1.removeSubreddit)(req.params.id);
        res.json({ message: 'Subreddit removed' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.deleteSubreddit = deleteSubreddit;
