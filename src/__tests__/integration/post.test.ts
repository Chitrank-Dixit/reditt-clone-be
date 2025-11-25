import request from 'supertest';
import app from '../../app';
import { createAuthenticatedAgent, createTestSubreddit } from '../../test-utils/helpers';

// Mock search service
jest.mock('../../services/searchService');

describe('Post Integration Tests', () => {
    describe('POST /api/posts', () => {
        it('should create a post when authenticated', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                title: 'Test Post Title',
                content: 'Test post content',
                subredditId: subreddit._id.toString(),
            };

            const response = await agent
                .post('/api/posts')
                .send(postData)
                .expect(201);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.title).toBe(postData.title);
            expect(response.body.content).toBe(postData.content);
            expect(response.body.subreddit.toString()).toBe(subreddit._id.toString());
        });

        it('should fail to create post when not authenticated', async () => {
            const user = await createAuthenticatedAgent().then(({ user }) => user);
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                title: 'Unauthorized Post',
                content: 'Test content',
                subredditId: subreddit._id.toString(),
            };

            const response = await request(app)
                .post('/api/posts')
                .send(postData)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to create post with non-existent subreddit', async () => {
            const { agent } = await createAuthenticatedAgent();

            const postData = {
                title: 'Test Post',
                content: 'Test content',
                subredditId: '507f1f77bcf86cd799439011',
            };

            const response = await agent
                .post('/api/posts')
                .send(postData)
                .expect(404);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Subreddit not found');
        });

        it('should fail to create post without required fields', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const postData = {
                title: 'Incomplete Post',
                // Missing content
                subredditId: subreddit._id.toString(),
            };

            const response = await agent
                .post('/api/posts')
                .send(postData)
                .expect(500);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('GET /api/posts', () => {
        it('should get all posts', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            // Create a few posts
            await agent.post('/api/posts').send({
                title: 'Post 1',
                content: 'Content 1',
                subredditId: subreddit._id.toString(),
            });

            await agent.post('/api/posts').send({
                title: 'Post 2',
                content: 'Content 2',
                subredditId: subreddit._id.toString(),
            });

            const response = await request(app).get('/api/posts').expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThanOrEqual(2);
        });

        it('should return empty array when no posts exist', async () => {
            const response = await request(app).get('/api/posts').expect(200);

            expect(Array.isArray(response.body)).toBe(true);
        });

        it('should populate author and subreddit fields', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            await agent.post('/api/posts').send({
                title: 'Populated Post',
                content: 'Content',
                subredditId: subreddit._id.toString(),
            });

            const response = await request(app).get('/api/posts').expect(200);

            expect(response.body[0]).toHaveProperty('author');
            expect(response.body[0].author).toHaveProperty('username');
            expect(response.body[0]).toHaveProperty('subreddit');
            expect(response.body[0].subreddit).toHaveProperty('name');
        });
    });

    describe('GET /api/posts/:id', () => {
        it('should get a single post by id', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const createResponse = await agent.post('/api/posts').send({
                title: 'Single Post',
                content: 'Single post content',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const response = await request(app)
                .get(`/api/posts/${postId}`)
                .expect(200);

            expect(response.body._id).toBe(postId);
            expect(response.body.title).toBe('Single Post');
        });

        it('should return 404 for non-existent post', async () => {
            const fakeId = '507f1f77bcf86cd799439011';

            const response = await request(app)
                .get(`/api/posts/${fakeId}`)
                .expect(404);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('not found');
        });
    });

    describe('PUT /api/posts/:id', () => {
        it('should update post when user is author', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const createResponse = await agent.post('/api/posts').send({
                title: 'Original Title',
                content: 'Original content',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const updateData = {
                title: 'Updated Title',
                content: 'Updated content',
            };

            const response = await agent
                .put(`/api/posts/${postId}`)
                .send(updateData)
                .expect(200);

            expect(response.body.title).toBe(updateData.title);
            expect(response.body.content).toBe(updateData.content);
        });

        it('should fail to update post when user is not author', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { agent: agent2 } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user1._id);

            const createResponse = await agent1.post('/api/posts').send({
                title: 'Original Post',
                content: 'Original content',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const response = await agent2
                .put(`/api/posts/${postId}`)
                .send({ title: 'Hacked Title' })
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to update post when not authenticated', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const createResponse = await agent.post('/api/posts').send({
                title: 'Original Post',
                content: 'Original content',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const response = await request(app)
                .put(`/api/posts/${postId}`)
                .send({ title: 'Updated' })
                .expect(401);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('DELETE /api/posts/:id', () => {
        it('should delete post when user is author', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const createResponse = await agent.post('/api/posts').send({
                title: 'To Delete',
                content: 'Delete this post',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const response = await agent
                .delete(`/api/posts/${postId}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('removed');
        });

        it('should fail to delete post when user is not author', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { agent: agent2 } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user1._id);

            const createResponse = await agent1.post('/api/posts').send({
                title: 'Cannot Delete',
                content: 'Cannot delete this',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const response = await agent2
                .delete(`/api/posts/${postId}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to delete post when not authenticated', async () => {
            const { agent, user } = await createAuthenticatedAgent();
            const subreddit = await createTestSubreddit(user._id);

            const createResponse = await agent.post('/api/posts').send({
                title: 'Cannot Delete',
                content: 'Cannot delete',
                subredditId: subreddit._id.toString(),
            });

            const postId = createResponse.body._id;

            const response = await request(app)
                .delete(`/api/posts/${postId}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
        });
    });
});
