import request from 'supertest';
import app from '../../app';
import User from '../../models/User';

// Mock search service
jest.mock('../../services/searchService');

describe('Auth Integration Tests', () => {
    describe('POST /api/auth/signup', () => {
        it('should register a new user successfully', async () => {
            const userData = {
                username: 'newuser',
                email: 'newuser@example.com',
                password: 'password123',
            };

            const response = await request(app)
                .post('/api/auth/signup')
                .send(userData)
                .expect(201);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.username).toBe(userData.username);
            expect(response.body.email).toBe(userData.email);
            expect(response.body.password).not.toBe(userData.password); // Should be hashed
        });

        it('should fail to register with duplicate email', async () => {
            const userData = {
                username: 'user1',
                email: 'duplicate@example.com',
                password: 'password123',
            };

            await request(app).post('/api/auth/signup').send(userData);

            const duplicateUser = {
                username: 'user2',
                email: 'duplicate@example.com',
                password: 'password456',
            };

            const response = await request(app)
                .post('/api/auth/signup')
                .send(duplicateUser)
                .expect(400);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('already exists');
        });

        it('should fail to register without required fields', async () => {
            const userData = {
                username: 'incomplete',
                // Missing email and password
            };

            const response = await request(app)
                .post('/api/auth/signup')
                .send(userData)
                .expect(500);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            // Create a test user
            await User.create({
                username: 'loginuser',
                email: 'login@example.com',
                password: 'password123',
            });
        });

        it('should login with valid credentials', async () => {
            const credentials = {
                email: 'login@example.com',
                password: 'password123',
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(credentials)
                .expect(200);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.email).toBe(credentials.email);
        });

        it('should fail to login with invalid email', async () => {
            const credentials = {
                email: 'wrong@example.com',
                password: 'password123',
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(credentials)
                .expect(400);

            expect(response.body).toHaveProperty('message');
        });

        it('should fail to login with invalid password', async () => {
            const credentials = {
                email: 'login@example.com',
                password: 'wrongpassword',
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(credentials)
                .expect(400);

            expect(response.body).toHaveProperty('message');
        });
    });

    describe('POST /api/auth/logout', () => {
        it('should logout successfully', async () => {
            const agent = request.agent(app);

            // First, create and login a user
            await User.create({
                username: 'logoutuser',
                email: 'logout@example.com',
                password: 'password123',
            });

            await agent.post('/api/auth/login').send({
                email: 'logout@example.com',
                password: 'password123',
            });

            // Then logout
            const response = await agent.post('/api/auth/logout').expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Logged out');
        });
    });

    describe('GET /api/auth/me', () => {
        it('should get current user when authenticated', async () => {
            const agent = request.agent(app);

            // Create and login a user
            const user = await User.create({
                username: 'meuser',
                email: 'me@example.com',
                password: 'password123',
            });

            await agent.post('/api/auth/login').send({
                email: 'me@example.com',
                password: 'password123',
            });

            const response = await agent.get('/api/auth/me').expect(200);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.username).toBe(user.username);
            expect(response.body.email).toBe(user.email);
        });

        it('should fail when not authenticated', async () => {
            const response = await request(app).get('/api/auth/me').expect(401);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Not authorized');
        });
    });
});
