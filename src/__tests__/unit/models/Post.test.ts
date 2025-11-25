import Post from '../../../models/Post';
import User from '../../../models/User';
import Subreddit from '../../../models/Subreddit';
import { createTestUser, createTestSubreddit } from '../../../test-utils/helpers';

describe('Post Model', () => {
    describe('Post Creation', () => {
        it('should create a post with valid data', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                title: 'Test Post Title',
                content: 'Test post content',
                author: user._id,
                subreddit: subreddit._id,
            };

            const post = await Post.create(postData);

            expect(post.title).toBe(postData.title);
            expect(post.content).toBe(postData.content);
            expect(post.author.toString()).toBe(user._id.toString());
            expect(post.subreddit.toString()).toBe(subreddit._id.toString());
            expect(post._id).toBeDefined();
            expect(post.createdAt).toBeDefined();
            expect(post.updatedAt).toBeDefined();
        });

        it('should fail to create post without required fields', async () => {
            const postData = {
                title: 'Test Post',
                // Missing content, author, and subreddit
            };

            await expect(Post.create(postData)).rejects.toThrow();
        });

        it('should fail to create post without title', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            };

            await expect(Post.create(postData)).rejects.toThrow();
        });

        it('should fail to create post without content', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                title: 'Test Title',
                author: user._id,
                subreddit: subreddit._id,
            };

            await expect(Post.create(postData)).rejects.toThrow();
        });

        it('should fail to create post without author', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                title: 'Test Title',
                content: 'Test content',
                subreddit: subreddit._id,
            };

            await expect(Post.create(postData)).rejects.toThrow();
        });

        it('should fail to create post without subreddit', async () => {
            const user = await createTestUser();

            const postData = {
                title: 'Test Title',
                content: 'Test content',
                author: user._id,
            };

            await expect(Post.create(postData)).rejects.toThrow();
        });
    });

    describe('Post Voting', () => {
        it('should initialize with empty upvotes array', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const post = await Post.create({
                title: 'Test Post',
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            });

            expect(post.upvotes).toBeDefined();
            expect(Array.isArray(post.upvotes)).toBe(true);
            expect(post.upvotes.length).toBe(0);
        });

        it('should initialize with empty downvotes array', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const post = await Post.create({
                title: 'Test Post',
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            });

            expect(post.downvotes).toBeDefined();
            expect(Array.isArray(post.downvotes)).toBe(true);
            expect(post.downvotes.length).toBe(0);
        });

        it('should allow adding upvotes', async () => {
            const user = await createTestUser();
            const voter = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const post = await Post.create({
                title: 'Test Post',
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            });

            post.upvotes.push(voter._id);
            await post.save();

            expect(post.upvotes.length).toBe(1);
            expect(post.upvotes[0].toString()).toBe(voter._id.toString());
        });

        it('should allow adding downvotes', async () => {
            const user = await createTestUser();
            const voter = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const post = await Post.create({
                title: 'Test Post',
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            });

            post.downvotes.push(voter._id);
            await post.save();

            expect(post.downvotes.length).toBe(1);
            expect(post.downvotes[0].toString()).toBe(voter._id.toString());
        });
    });

    describe('Post References', () => {
        it('should populate author reference', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const post = await Post.create({
                title: 'Test Post',
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            });

            const populatedPost = await Post.findById(post._id).populate('author');
            expect(populatedPost?.author).toBeDefined();
            expect((populatedPost?.author as any).username).toBe(user.username);
        });

        it('should populate subreddit reference', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);

            const post = await Post.create({
                title: 'Test Post',
                content: 'Test content',
                author: user._id,
                subreddit: subreddit._id,
            });

            const populatedPost = await Post.findById(post._id).populate('subreddit');
            expect(populatedPost?.subreddit).toBeDefined();
            expect((populatedPost?.subreddit as any).name).toBe(subreddit.name);
        });
    });
});
