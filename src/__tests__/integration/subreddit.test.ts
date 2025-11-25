import request from 'supertest';
import app from '../../app';
import { createAuthenticatedAgent, createTestUser } from '../../test-utils/helpers';

// Mock search service
jest.mock('../../services/searchService');

describe('Subreddit Integration Tests', () => {
    describe('POST /api/subreddits', () => {
        it('should create a subreddit when authenticated', async () => {
            const { agent } = await createAuthenticatedAgent();

            const subredditData = {
                name: 'testsubreddit',
                description: 'Test subreddit description',
            };

            const response = await agent
                .post('/api/subreddits')
                .send(subredditData)
                .expect(201);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.name).toBe(subredditData.name);
            expect(response.body.description).toBe(subredditData.description);
            expect(response.body).toHaveProperty('creator');
        });

        it('should fail to create subreddit when not authenticated', async () => {
            const subredditData = {
                name: 'unauthsubreddit',
                description: 'Test description',
            };

            const response = await request(app)
                .post('/api/subreddits')
                .send(subredditData)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to create subreddit with duplicate name', async () => {
            const { agent } = await createAuthenticatedAgent();

            const subredditData = {
                name: 'duplicatesubreddit',
                description: 'First subreddit',
            };

            await agent.post('/api/subreddits').send(subredditData);

            const response = await agent
                .post('/api/subreddits')
                .send(subredditData)
                .expect(500);

            expect(response.body).toHaveProperty('message');
        });

        it('should fail to create subreddit without required fields', async () => {
            const { agent } = await createAuthenticatedAgent();

            const subredditData = {
                name: 'incomplete',
                // Missing description
            };

            const response = await agent
                .post('/api/subreddits')
                .send(subredditData)
                .expect(500);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('GET /api/subreddits', () => {
        it('should get all subreddits', async () => {
            const { agent } = await createAuthenticatedAgent();

            // Create a few subreddits
            await agent.post('/api/subreddits').send({
                name: 'subreddit1',
                description: 'Description 1',
            });

            await agent.post('/api/subreddits').send({
                name: 'subreddit2',
                description: 'Description 2',
            });

            const response = await request(app).get('/api/subreddits').expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThanOrEqual(2);
        });

        it('should return empty array when no subreddits exist', async () => {
            const response = await request(app).get('/api/subreddits').expect(200);

            expect(Array.isArray(response.body)).toBe(true);
        });
    });

    describe('GET /api/subreddits/:id', () => {
        it('should get a single subreddit by id', async () => {
            const { agent } = await createAuthenticatedAgent();

            const createResponse = await agent.post('/api/subreddits').send({
                name: 'singlesubreddit',
                description: 'Single subreddit description',
            });

            const subredditId = createResponse.body._id;

            const response = await request(app)
                .get(`/api/subreddits/${subredditId}`)
                .expect(200);

            expect(response.body._id).toBe(subredditId);
            expect(response.body.name).toBe('singlesubreddit');
        });

        it('should return 404 for non-existent subreddit', async () => {
            const fakeId = '507f1f77bcf86cd799439011';

            const response = await request(app)
                .get(`/api/subreddits/${fakeId}`)
                .expect(404);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('not found');
        });
    });

    describe('PUT /api/subreddits/:id', () => {
        it('should update subreddit when user is creator', async () => {
            const { agent } = await createAuthenticatedAgent();

            const createResponse = await agent.post('/api/subreddits').send({
                name: 'updatesubreddit',
                description: 'Original description',
            });

            const subredditId = createResponse.body._id;

            const updateData = {
                description: 'Updated description',
            };

            const response = await agent
                .put(`/api/subreddits/${subredditId}`)
                .send(updateData)
                .expect(200);

            expect(response.body.description).toBe(updateData.description);
        });

        it('should fail to update subreddit when user is not creator', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { agent: agent2 } = await createAuthenticatedAgent();

            const createResponse = await agent1.post('/api/subreddits').send({
                name: 'notcreatorsubreddit',
                description: 'Original description',
            });

            const subredditId = createResponse.body._id;

            const response = await agent2
                .put(`/api/subreddits/${subredditId}`)
                .send({ description: 'Hacked description' })
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to update subreddit when not authenticated', async () => {
            const { agent } = await createAuthenticatedAgent();

            const createResponse = await agent.post('/api/subreddits').send({
                name: 'unauthupdate',
                description: 'Original description',
            });

            const subredditId = createResponse.body._id;

            const response = await request(app)
                .put(`/api/subreddits/${subredditId}`)
                .send({ description: 'Updated' })
                .expect(401);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('DELETE /api/subreddits/:id', () => {
        it('should delete subreddit when user is creator', async () => {
            const { agent } = await createAuthenticatedAgent();

            const createResponse = await agent.post('/api/subreddits').send({
                name: 'deletesubreddit',
                description: 'To be deleted',
            });

            const subredditId = createResponse.body._id;

            const response = await agent
                .delete(`/api/subreddits/${subredditId}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('removed');
        });

        it('should fail to delete subreddit when user is not creator', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { agent: agent2 } = await createAuthenticatedAgent();

            const createResponse = await agent1.post('/api/subreddits').send({
                name: 'notcreatordel',
                description: 'Cannot delete',
            });

            const subredditId = createResponse.body._id;

            const response = await agent2
                .delete(`/api/subreddits/${subredditId}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to delete subreddit when not authenticated', async () => {
            const { agent } = await createAuthenticatedAgent();

            const createResponse = await agent.post('/api/subreddits').send({
                name: 'unauthdelete',
                description: 'Cannot delete',
            });

            const subredditId = createResponse.body._id;

            const response = await request(app)
                .delete(`/api/subreddits/${subredditId}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
        });
    });
});
