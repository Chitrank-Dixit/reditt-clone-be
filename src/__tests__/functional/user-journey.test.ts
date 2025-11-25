import request from 'supertest';
import app from '../../app';
import User from '../../models/User';

// Mock search service
jest.mock('../../services/searchService');

describe('User Journey Functional Tests', () => {
    describe('Complete User Signup to Post Creation Flow', () => {
        it('should allow user to signup, create subreddit, create post, and comment', async () => {
            const agent = request.agent(app);

            // Step 1: User signs up
            const signupData = {
                username: 'journeyuser',
                email: 'journey@example.com',
                password: 'password123',
            };

            const signupResponse = await agent
                .post('/api/auth/signup')
                .send(signupData)
                .expect(201);

            expect(signupResponse.body).toHaveProperty('_id');
            const userId = signupResponse.body._id;

            // Step 2: User creates a subreddit
            const subredditData = {
                name: 'journeysubreddit',
                description: 'A subreddit for testing user journey',
            };

            const subredditResponse = await agent
                .post('/api/subreddits')
                .send(subredditData)
                .expect(201);

            expect(subredditResponse.body).toHaveProperty('_id');
            const subredditId = subredditResponse.body._id;

            // Step 3: User creates a post in the subreddit
            const postData = {
                title: 'My First Post',
                content: 'This is my first post in this subreddit!',
                subredditId: subredditId,
            };

            const postResponse = await agent
                .post('/api/posts')
                .send(postData)
                .expect(201);

            expect(postResponse.body).toHaveProperty('_id');
            expect(postResponse.body.title).toBe(postData.title);
            const postId = postResponse.body._id;

            // Step 4: User comments on their own post
            const commentData = {
                content: 'This is my first comment!',
                postId: postId,
            };

            const commentResponse = await agent
                .post('/api/comments')
                .send(commentData)
                .expect(201);

            expect(commentResponse.body).toHaveProperty('_id');
            expect(commentResponse.body.content).toBe(commentData.content);

            // Step 5: Verify the comment appears in the post's comments
            const commentsResponse = await agent
                .get(`/api/comments/post/${postId}`)
                .expect(200);

            expect(commentsResponse.body.length).toBe(1);
            expect(commentsResponse.body[0].content).toBe(commentData.content);
        });

        it('should allow user to create nested comment thread', async () => {
            const agent = request.agent(app);

            // Setup: Create user, subreddit, and post
            await agent.post('/api/auth/signup').send({
                username: 'threaduser',
                email: 'thread@example.com',
                password: 'password123',
            });

            const subredditResponse = await agent.post('/api/subreddits').send({
                name: 'threadsubreddit',
                description: 'Testing nested comments',
            });

            const postResponse = await agent.post('/api/posts').send({
                title: 'Thread Post',
                content: 'Post for testing nested comments',
                subredditId: subredditResponse.body._id,
            });

            const postId = postResponse.body._id;

            // Create level 1 comment
            const level1Response = await agent.post('/api/comments').send({
                content: 'Level 1 comment',
                postId: postId,
            });

            const level1Id = level1Response.body._id;

            // Create level 2 comment (reply to level 1)
            const level2Response = await agent.post('/api/comments').send({
                content: 'Level 2 comment',
                postId: postId,
                parentCommentId: level1Id,
            });

            const level2Id = level2Response.body._id;

            // Create level 3 comment (reply to level 2)
            const level3Response = await agent.post('/api/comments').send({
                content: 'Level 3 comment',
                postId: postId,
                parentCommentId: level2Id,
            });

            expect(level3Response.body.parentComment).toBe(level2Id);

            // Verify all comments are associated with the post
            const allCommentsResponse = await agent
                .get(`/api/comments/post/${postId}`)
                .expect(200);

            expect(allCommentsResponse.body.length).toBe(3);
        });
    });

    describe('User Follow/Unfollow Flow', () => {
        it('should allow user to follow and then unfollow another user', async () => {
            const agent1 = request.agent(app);
            const agent2 = request.agent(app);

            // Create first user
            const user1Response = await agent1.post('/api/auth/signup').send({
                username: 'follower',
                email: 'follower@example.com',
                password: 'password123',
            });

            // Create second user
            const user2Response = await agent2.post('/api/auth/signup').send({
                username: 'followee',
                email: 'followee@example.com',
                password: 'password123',
            });

            const user2Id = user2Response.body._id;

            // User 1 follows User 2
            const followResponse = await agent1
                .put(`/api/users/follow/${user2Id}`)
                .expect(200);

            expect(followResponse.body.message).toContain('followed');

            // Verify User 1 is following User 2
            const user1Data = await User.findOne({ email: 'follower@example.com' });
            expect(user1Data?.following).toContainEqual(user2Id);

            // User 1 unfollows User 2
            const unfollowResponse = await agent1
                .put(`/api/users/unfollow/${user2Id}`)
                .expect(200);

            expect(unfollowResponse.body.message).toContain('unfollowed');

            // Verify User 1 is no longer following User 2
            const updatedUser1Data = await User.findOne({ email: 'follower@example.com' });
            expect(updatedUser1Data?.following).not.toContainEqual(user2Id);
        });
    });

    describe('User Block/Unblock Flow', () => {
        it('should allow user to block and then unblock another user', async () => {
            const agent1 = request.agent(app);
            const agent2 = request.agent(app);

            // Create first user
            await agent1.post('/api/auth/signup').send({
                username: 'blocker',
                email: 'blocker@example.com',
                password: 'password123',
            });

            // Create second user
            const user2Response = await agent2.post('/api/auth/signup').send({
                username: 'blockee',
                email: 'blockee@example.com',
                password: 'password123',
            });

            const user2Id = user2Response.body._id;

            // User 1 blocks User 2
            const blockResponse = await agent1
                .put(`/api/users/block/${user2Id}`)
                .expect(200);

            expect(blockResponse.body.message).toContain('blocked');

            // Verify User 2 is in User 1's blocked list
            const user1Data = await User.findOne({ email: 'blocker@example.com' });
            expect(user1Data?.blockedUsers).toContainEqual(user2Id);

            // User 1 unblocks User 2
            const unblockResponse = await agent1
                .put(`/api/users/unblock/${user2Id}`)
                .expect(200);

            expect(unblockResponse.body.message).toContain('unblocked');

            // Verify User 2 is no longer in User 1's blocked list
            const updatedUser1Data = await User.findOne({ email: 'blocker@example.com' });
            expect(updatedUser1Data?.blockedUsers).not.toContainEqual(user2Id);
        });
    });

    describe('Post Edit and Delete Flow', () => {
        it('should allow user to create, edit, and delete a post', async () => {
            const agent = request.agent(app);

            // Setup: Create user and subreddit
            await agent.post('/api/auth/signup').send({
                username: 'edituser',
                email: 'edit@example.com',
                password: 'password123',
            });

            const subredditResponse = await agent.post('/api/subreddits').send({
                name: 'editsubreddit',
                description: 'Testing post editing',
            });

            // Create a post
            const createPostResponse = await agent.post('/api/posts').send({
                title: 'Original Title',
                content: 'Original content',
                subredditId: subredditResponse.body._id,
            });

            const postId = createPostResponse.body._id;
            expect(createPostResponse.body.title).toBe('Original Title');

            // Edit the post
            const editPostResponse = await agent
                .put(`/api/posts/${postId}`)
                .send({
                    title: 'Updated Title',
                    content: 'Updated content',
                })
                .expect(200);

            expect(editPostResponse.body.title).toBe('Updated Title');
            expect(editPostResponse.body.content).toBe('Updated content');

            // Verify the edit persisted
            const getPostResponse = await agent
                .get(`/api/posts/${postId}`)
                .expect(200);

            expect(getPostResponse.body.title).toBe('Updated Title');

            // Delete the post
            const deletePostResponse = await agent
                .delete(`/api/posts/${postId}`)
                .expect(200);

            expect(deletePostResponse.body.message).toContain('removed');

            // Verify the post is deleted
            const getDeletedPostResponse = await agent
                .get(`/api/posts/${postId}`)
                .expect(404);

            expect(getDeletedPostResponse.body.message).toContain('not found');
        });
    });

    describe('Multi-User Interaction Flow', () => {
        it('should handle multiple users interacting with same content', async () => {
            const agent1 = request.agent(app);
            const agent2 = request.agent(app);
            const agent3 = request.agent(app);

            // Create three users
            await agent1.post('/api/auth/signup').send({
                username: 'user1',
                email: 'user1@example.com',
                password: 'password123',
            });

            await agent2.post('/api/auth/signup').send({
                username: 'user2',
                email: 'user2@example.com',
                password: 'password123',
            });

            await agent3.post('/api/auth/signup').send({
                username: 'user3',
                email: 'user3@example.com',
                password: 'password123',
            });

            // User 1 creates a subreddit
            const subredditResponse = await agent1.post('/api/subreddits').send({
                name: 'multiusersubreddit',
                description: 'Subreddit for multi-user testing',
            });

            const subredditId = subredditResponse.body._id;

            // User 2 creates a post in User 1's subreddit
            const postResponse = await agent2.post('/api/posts').send({
                title: 'User 2 Post',
                content: 'Post by user 2',
                subredditId: subredditId,
            });

            const postId = postResponse.body._id;

            // User 3 comments on User 2's post
            const commentResponse = await agent3.post('/api/comments').send({
                content: 'Comment by user 3',
                postId: postId,
            });

            expect(commentResponse.body.content).toBe('Comment by user 3');

            // User 1 also comments on User 2's post
            await agent1.post('/api/comments').send({
                content: 'Comment by user 1',
                postId: postId,
            });

            // Verify all comments are present
            const commentsResponse = await agent1
                .get(`/api/comments/post/${postId}`)
                .expect(200);

            expect(commentsResponse.body.length).toBe(2);
        });
    });

    describe('Authentication State Flow', () => {
        it('should maintain authentication across multiple requests', async () => {
            const agent = request.agent(app);

            // Signup
            await agent.post('/api/auth/signup').send({
                username: 'persistuser',
                email: 'persist@example.com',
                password: 'password123',
            });

            // Verify authenticated state persists
            const meResponse1 = await agent.get('/api/auth/me').expect(200);
            expect(meResponse1.body.username).toBe('persistuser');

            // Create subreddit (requires auth)
            await agent.post('/api/subreddits').send({
                name: 'persistsubreddit',
                description: 'Testing auth persistence',
            });

            // Verify still authenticated
            const meResponse2 = await agent.get('/api/auth/me').expect(200);
            expect(meResponse2.body.username).toBe('persistuser');

            // Logout
            await agent.post('/api/auth/logout').expect(200);

            // Verify no longer authenticated
            await agent.get('/api/auth/me').expect(401);
        });
    });
});
