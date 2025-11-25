import request from 'supertest';
import app from '../app';
import User from '../models/User';
import Subreddit from '../models/Subreddit';
import Post from '../models/Post';
import Comment from '../models/Comment';

// Mock search service to avoid Elasticsearch dependency
jest.mock('../services/searchService', () => ({
    indexUser: jest.fn(),
    indexPost: jest.fn(),
    removePost: jest.fn(),
    searchPosts: jest.fn(),
    searchSubreddits: jest.fn(),
}));

export interface TestUser {
    _id: any;
    username: string;
    email: string;
    password: string;
}

export interface AuthenticatedAgent {
    agent: any;
    user: any;
}

/**
 * Create a test user in the database
 */
export const createTestUser = async (overrides: Partial<TestUser> = {}): Promise<any> => {
    const defaultUser = {
        username: `testuser_${Date.now()}`,
        email: `test_${Date.now()}@example.com`,
        password: 'password123',
    };

    const userData = { ...defaultUser, ...overrides };
    const user = await User.create(userData);
    return user;
};

/**
 * Create an authenticated agent with a logged-in user
 */
export const createAuthenticatedAgent = async (
    userData: Partial<TestUser> = {}
): Promise<AuthenticatedAgent> => {
    const agent = request.agent(app);

    const user = await createTestUser(userData);

    // Login the user
    await agent
        .post('/api/auth/login')
        .send({
            email: user.email,
            password: userData.password || 'password123',
        });

    return { agent, user };
};

/**
 * Create a test subreddit
 */
export const createTestSubreddit = async (creatorId: any, overrides: any = {}): Promise<any> => {
    const defaultSubreddit = {
        name: `testsubreddit_${Date.now()}`,
        description: 'Test subreddit description',
        creator: creatorId,
    };

    const subredditData = { ...defaultSubreddit, ...overrides };
    const subreddit = await Subreddit.create(subredditData);
    return subreddit;
};

/**
 * Create a test post
 */
export const createTestPost = async (
    authorId: any,
    subredditId: any,
    overrides: any = {}
): Promise<any> => {
    const defaultPost = {
        title: `Test Post ${Date.now()}`,
        content: 'Test post content',
        author: authorId,
        subreddit: subredditId,
    };

    const postData = { ...defaultPost, ...overrides };
    const post = await Post.create(postData);
    return post;
};

/**
 * Create a test comment
 */
export const createTestComment = async (
    authorId: any,
    postId: any,
    overrides: any = {}
): Promise<any> => {
    const defaultComment = {
        content: `Test comment ${Date.now()}`,
        author: authorId,
        post: postId,
    };

    const commentData = { ...defaultComment, ...overrides };
    const comment = await Comment.create(commentData);
    return comment;
};
