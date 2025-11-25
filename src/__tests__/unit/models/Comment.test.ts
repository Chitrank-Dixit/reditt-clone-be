import Comment from '../../../models/Comment';
import { createTestUser, createTestSubreddit, createTestPost } from '../../../test-utils/helpers';

describe('Comment Model', () => {
    describe('Comment Creation', () => {
        it('should create a comment with valid data', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const commentData = {
                content: 'Test comment content',
                author: user._id,
                post: post._id,
            };

            const comment = await Comment.create(commentData);

            expect(comment.content).toBe(commentData.content);
            expect(comment.author.toString()).toBe(user._id.toString());
            expect(comment.post.toString()).toBe(post._id.toString());
            expect(comment.parentComment).toBeNull();
            expect(comment._id).toBeDefined();
            expect(comment.createdAt).toBeDefined();
            expect(comment.updatedAt).toBeDefined();
        });

        it('should fail to create comment without required fields', async () => {
            const commentData = {
                content: 'Test comment',
                // Missing author and post
            };

            await expect(Comment.create(commentData)).rejects.toThrow();
        });

        it('should fail to create comment without content', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const commentData = {
                author: user._id,
                post: post._id,
            };

            await expect(Comment.create(commentData)).rejects.toThrow();
        });

        it('should fail to create comment without author', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const commentData = {
                content: 'Test comment',
                post: post._id,
            };

            await expect(Comment.create(commentData)).rejects.toThrow();
        });

        it('should fail to create comment without post', async () => {
            const user = await createTestUser();

            const commentData = {
                content: 'Test comment',
                author: user._id,
            };

            await expect(Comment.create(commentData)).rejects.toThrow();
        });
    });

    describe('Nested Comments', () => {
        it('should create a nested comment with parent reference', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const parentComment = await Comment.create({
                content: 'Parent comment',
                author: user._id,
                post: post._id,
            });

            const childComment = await Comment.create({
                content: 'Child comment',
                author: user._id,
                post: post._id,
                parentComment: parentComment._id,
            });

            expect(childComment.parentComment).toBeDefined();
            expect(childComment.parentComment?.toString()).toBe(parentComment._id.toString());
        });

        it('should allow multiple levels of nesting', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const level1 = await Comment.create({
                content: 'Level 1',
                author: user._id,
                post: post._id,
            });

            const level2 = await Comment.create({
                content: 'Level 2',
                author: user._id,
                post: post._id,
                parentComment: level1._id,
            });

            const level3 = await Comment.create({
                content: 'Level 3',
                author: user._id,
                post: post._id,
                parentComment: level2._id,
            });

            expect(level1.parentComment).toBeNull();
            expect(level2.parentComment?.toString()).toBe(level1._id.toString());
            expect(level3.parentComment?.toString()).toBe(level2._id.toString());
        });
    });

    describe('Comment Voting', () => {
        it('should initialize with empty upvotes array', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const comment = await Comment.create({
                content: 'Test comment',
                author: user._id,
                post: post._id,
            });

            expect(comment.upvotes).toBeDefined();
            expect(Array.isArray(comment.upvotes)).toBe(true);
            expect(comment.upvotes.length).toBe(0);
        });

        it('should initialize with empty downvotes array', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const comment = await Comment.create({
                content: 'Test comment',
                author: user._id,
                post: post._id,
            });

            expect(comment.downvotes).toBeDefined();
            expect(Array.isArray(comment.downvotes)).toBe(true);
            expect(comment.downvotes.length).toBe(0);
        });

        it('should allow adding upvotes', async () => {
            const user = await createTestUser();
            const voter = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const comment = await Comment.create({
                content: 'Test comment',
                author: user._id,
                post: post._id,
            });

            comment.upvotes.push(voter._id);
            await comment.save();

            expect(comment.upvotes.length).toBe(1);
            expect(comment.upvotes[0].toString()).toBe(voter._id.toString());
        });

        it('should allow adding downvotes', async () => {
            const user = await createTestUser();
            const voter = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const comment = await Comment.create({
                content: 'Test comment',
                author: user._id,
                post: post._id,
            });

            comment.downvotes.push(voter._id);
            await comment.save();

            expect(comment.downvotes.length).toBe(1);
            expect(comment.downvotes[0].toString()).toBe(voter._id.toString());
        });
    });

    describe('Comment References', () => {
        it('should populate author reference', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const comment = await Comment.create({
                content: 'Test comment',
                author: user._id,
                post: post._id,
            });

            const populatedComment = await Comment.findById(comment._id).populate('author');
            expect(populatedComment?.author).toBeDefined();
            expect((populatedComment?.author as any).username).toBe(user.username);
        });

        it('should populate post reference', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const comment = await Comment.create({
                content: 'Test comment',
                author: user._id,
                post: post._id,
            });

            const populatedComment = await Comment.findById(comment._id).populate('post');
            expect(populatedComment?.post).toBeDefined();
            expect((populatedComment?.post as any).title).toBe(post.title);
        });

        it('should populate parent comment reference', async () => {
            const user = await createTestUser();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const parentComment = await Comment.create({
                content: 'Parent comment',
                author: user._id,
                post: post._id,
            });

            const childComment = await Comment.create({
                content: 'Child comment',
                author: user._id,
                post: post._id,
                parentComment: parentComment._id,
            });

            const populatedComment = await Comment.findById(childComment._id).populate('parentComment');
            expect(populatedComment?.parentComment).toBeDefined();
            expect((populatedComment?.parentComment as any).content).toBe(parentComment.content);
        });
    });
});
