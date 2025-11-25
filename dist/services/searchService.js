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
exports.searchAll = exports.removePost = exports.removeSubreddit = exports.removeUser = exports.indexPost = exports.indexSubreddit = exports.indexUser = void 0;
const elasticsearch_1 = __importDefault(require("../config/elasticsearch"));
const indexUser = (user) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield elasticsearch_1.default.index({
            index: 'users',
            id: user._id.toString(),
            body: {
                username: user.username,
                email: user.email,
            },
        });
    }
    catch (error) {
        console.error('Error indexing user:', error);
    }
});
exports.indexUser = indexUser;
const indexSubreddit = (subreddit) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield elasticsearch_1.default.index({
            index: 'subreddits',
            id: subreddit._id.toString(),
            body: {
                name: subreddit.name,
                description: subreddit.description,
            },
        });
    }
    catch (error) {
        console.error('Error indexing subreddit:', error);
    }
});
exports.indexSubreddit = indexSubreddit;
const indexPost = (post) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield elasticsearch_1.default.index({
            index: 'posts',
            id: post._id.toString(),
            body: {
                title: post.title,
                content: post.content,
                subreddit: post.subreddit,
                author: post.author,
            },
        });
    }
    catch (error) {
        console.error('Error indexing post:', error);
    }
});
exports.indexPost = indexPost;
const removeUser = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield elasticsearch_1.default.delete({
            index: 'users',
            id: userId,
        });
    }
    catch (error) {
        console.error('Error removing user from index:', error);
    }
});
exports.removeUser = removeUser;
const removeSubreddit = (subredditId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield elasticsearch_1.default.delete({
            index: 'subreddits',
            id: subredditId,
        });
    }
    catch (error) {
        console.error('Error removing subreddit from index:', error);
    }
});
exports.removeSubreddit = removeSubreddit;
const removePost = (postId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield elasticsearch_1.default.delete({
            index: 'posts',
            id: postId,
        });
    }
    catch (error) {
        console.error('Error removing post from index:', error);
    }
});
exports.removePost = removePost;
const searchAll = (query) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield elasticsearch_1.default.search({
            index: ['users', 'subreddits', 'posts'],
            query: {
                multi_match: {
                    query: query,
                    fields: ['username', 'name', 'description', 'title', 'content'],
                },
            },
        });
        return result.hits.hits;
    }
    catch (error) {
        console.error('Error searching:', error);
        return [];
    }
});
exports.searchAll = searchAll;
