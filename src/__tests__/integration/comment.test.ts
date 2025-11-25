import request from 'supertest';
import app from '../../app';
import {
    createAuthenticatedAgent,
    createTestSubreddit,
    createTestPost,
} from '../../test-utils/helpers';

// Mock search service
jest.mock('../../services/searchService');

describe('Comment Integration Tests', () => {
    describe('POST /api/comments', () => {
        it('should create a comment when authenticated', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const commentData = {
                content: 'Test comment content',
                postId: post._id.toString(),
            };

            const response = await agent
                .post('/api/comments')
                .send(commentData)
                .expect(201);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.content).toBe(commentData.content);
            expect(response.body.post.toString()).toBe(post._id.toString());
        });

        it('should create a nested comment with parent reference', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const parentCommentResponse = await agent.post('/api/comments').send({
                content: 'Parent comment',
                postId: post._id.toString(),
            });

            const parentCommentId = parentCommentResponse.body._id;

            const childCommentData = {
                content: 'Child comment',
                postId: post._id.toString(),
                parentCommentId: parentCommentId,
            };

            const response = await agent
                .post('/api/comments')
                .send(childCommentData)
                .expect(201);

            expect(response.body.content).toBe(childCommentData.content);
            expect(response.body.parentComment?.toString()).toBe(parentCommentId);
        });

        it('should fail to create comment when not authenticated', async () => {
            const { user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const commentData = {
                content: 'Unauthorized comment',
                postId: post._id.toString(),
            };

            const response = await request(app)
                .post('/api/comments')
                .send(commentData)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to create comment with non-existent post', async () => {
            const { agent } = await createAuthenticatedAgent();

            const commentData = {
                content: 'Test comment',
                postId: '507f1f77bcf86cd799439011',
            };

            const response = await agent
                .post('/api/comments')
                .send(commentData)
                .expect(404);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Post not found');
        });
    });

    describe('GET /api/comments/:postId', () => {
        it('should get all comments for a post', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            // Create a few comments
            await agent.post('/api/comments').send({
                content: 'Comment 1',
                postId: post._id.toString(),
            });

            await agent.post('/api/comments').send({
                content: 'Comment 2',
                postId: post._id.toString(),
            });

            const response = await request(app)
                .get(`/api/comments/post/${post._id}`)
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(2);
        });

        it('should return empty array when no comments exist for post', async () => {
            const { user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const response = await request(app)
                .get(`/api/comments/${post._id}`)
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(0);
        });

        it('should populate author field', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            await agent.post('/api/comments').send({
                content: 'Populated comment',
                postId: post._id.toString(),
            });

            const response = await request(app)
                .get(`/api/comments/${post._id}`)
                .expect(200);

            expect(response.body[0]).toHaveProperty('author');
            expect(response.body[0].author).toHaveProperty('username');
        });
    });

    describe('PUT /api/comments/:id', () => {
        it('should update comment when user is author', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const createResponse = await agent.post('/api/comments').send({
                content: 'Original comment',
                postId: post._id.toString(),
            });

            const commentId = createResponse.body._id;

            const updateData = {
                content: 'Updated comment',
            };

            const response = await agent
                .put(`/api/comments/${commentId}`)
                .send(updateData)
                .expect(200);

            expect(response.body.content).toBe(updateData.content);
        });

        it('should fail to update comment when user is not author', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { agent: agent2 } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user1._id);
            const post = await createTestPost(user1._id, subreddit._id);

            const createResponse = await agent1.post('/api/comments').send({
                content: 'Original comment',
                postId: post._id.toString(),
            });

            const commentId = createResponse.body._id;

            const response = await agent2
                .put(`/api/comments/${commentId}`)
                .send({ content: 'Hacked comment' })
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to update comment when not authenticated', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const createResponse = await agent.post('/api/comments').send({
                content: 'Original comment',
                postId: post._id.toString(),
            });

            const commentId = createResponse.body._id;

            const response = await request(app)
                .put(`/api/comments/${commentId}`)
                .send({ content: 'Updated' })
                .expect(401);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('DELETE /api/comments/:id', () => {
        it('should delete comment when user is author', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const createResponse = await agent.post('/api/comments').send({
                content: 'To delete',
                postId: post._id.toString(),
            });

            const commentId = createResponse.body._id;

            const response = await agent
                .delete(`/api/comments/${commentId}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('removed');
        });

        it('should fail to delete comment when user is not author', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { agent: agent2 } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user1._id);
            const post = await createTestPost(user1._id, subreddit._id);

            const createResponse = await agent1.post('/api/comments').send({
                content: 'Cannot delete',
                postId: post._id.toString(),
            });

            const commentId = createResponse.body._id;

            const response = await agent2
                .delete(`/api/comments/${commentId}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to delete comment when not authenticated', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);
            const post = await createTestPost(user._id, subreddit._id);

            const createResponse = await agent.post('/api/comments').send({
                content: 'Cannot delete',
                postId: post._id.toString(),
            });

            const commentId = createResponse.body._id;

            const response = await request(app)
                .delete(`/api/comments/${commentId}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
        });
    });
});
