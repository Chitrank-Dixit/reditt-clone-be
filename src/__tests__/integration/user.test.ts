import request from 'supertest';
import app from '../../app';
import { createAuthenticatedAgent } from '../../test-utils/helpers';

// Mock search service
jest.mock('../../services/searchService');

describe('User Integration Tests', () => {
    describe('PUT /api/users/follow/:id', () => {
        it('should follow a user when authenticated', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            const response = await agent1
                .put(`/api/users/follow/${user2._id}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('followed');
        });

        it('should fail to follow yourself', async () => {
            const { agent, user } = await createAuthenticatedAgent();

            const response = await agent
                .put(`/api/users/follow/${user._id}`)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('cannot follow yourself');
        });

        it('should fail to follow a user already following', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            // Follow once
            await agent1.post(`/api/users/${user2._id}/follow`);

            // Try to follow again
            const response = await agent1
                .put(`/api/users/follow/${user2._id}`)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('already following');
        });

        it('should fail to follow when not authenticated', async () => {
            const { user } = await createAuthenticatedAgent();

            const response = await request(app)
                .put(`/api/users/follow/${user._id}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to follow non-existent user', async () => {
            const { agent } = await createAuthenticatedAgent();

            const response = await agent
                .put('/api/users/follow/507f1f77bcf86cd799439011')
                .expect(404);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('not found');
        });
    });

    describe('PUT /api/users/unfollow/:id', () => {
        it('should unfollow a user when authenticated', async () => {
            const { agent: agent1, user: user1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            // First follow the user
            await agent1.post(`/api/users/${user2._id}/follow`);

            // Then unfollow
            const response = await agent1
                .put(`/api/users/unfollow/${user2._id}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('unfollowed');
        });

        it('should fail to unfollow a user not following', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            const response = await agent1
                .put(`/api/users/unfollow/${user2._id}`)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('not following');
        });

        it('should fail to unfollow when not authenticated', async () => {
            const { user } = await createAuthenticatedAgent();

            const response = await request(app)
                .put(`/api/users/unfollow/${user._id}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });
    });

    describe('PUT /api/users/block/:id', () => {
        it('should block a user when authenticated', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            const response = await agent1
                .put(`/api/users/block/${user2._id}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('blocked');
        });

        it('should fail to block yourself', async () => {
            const { agent, user } = await createAuthenticatedAgent();

            const response = await agent
                .put(`/api/users/block/${user._id}`)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('cannot block yourself');
        });

        it('should fail to block a user already blocked', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            // Block once
            await agent1.post(`/api/users/${user2._id}/block`);

            // Try to block again
            const response = await agent1
                .put(`/api/users/block/${user2._id}`)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('already blocked');
        });

        it('should fail to block when not authenticated', async () => {
            const { user } = await createAuthenticatedAgent();

            const response = await request(app)
                .put(`/api/users/block/${user._id}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });

        it('should fail to block non-existent user', async () => {
            const { agent } = await createAuthenticatedAgent();

            const response = await agent
                .put('/api/users/block/507f1f77bcf86cd799439011')
                .expect(404);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('not found');
        });
    });

    describe('PUT /api/users/unblock/:id', () => {
        it('should unblock a user when authenticated', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            // First block the user
            await agent1.post(`/api/users/${user2._id}/block`);

            // Then unblock
            const response = await agent1
                .put(`/api/users/unblock/${user2._id}`)
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('unblocked');
        });

        it('should fail to unblock a user not blocked', async () => {
            const { agent: agent1 } = await createAuthenticatedAgent();
            const { user: user2 } = await createAuthenticatedAgent();

            const response = await agent1
                .put(`/api/users/unblock/${user2._id}`)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('not blocked');
        });

        it('should fail to unblock when not authenticated', async () => {
            const { user } = await createAuthenticatedAgent();

            const response = await request(app)
                .put(`/api/users/unblock/${user._id}`)
                .expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });
    });
});
