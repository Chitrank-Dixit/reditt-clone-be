import request from 'supertest';
import app from '../../app';
import Subreddit from '../../models/Subreddit';
import Post from '../../models/Post';

// Mock search service
jest.mock('../../services/searchService');

describe('Subreddit Management Functional Tests', () => {
    describe('Complete Subreddit Lifecycle', () => {
        it('should handle full subreddit creation, posting, and management flow', async () => {
            const agent = request.agent(app);

            // Step 1: User signs up
            await agent.post('/api/auth/signup').send({
                username: 'subredditowner',
                email: 'owner@example.com',
                password: 'password123',
            });

            // Step 2: Create a subreddit
            const subredditResponse = await agent.post('/api/subreddits').send({
                name: 'mysubreddit',
                description: 'Original description',
            });

            const subredditId = subredditResponse.body._id;
            expect(subredditResponse.body.name).toBe('mysubreddit');

            // Step 3: Create multiple posts in the subreddit
            const post1Response = await agent.post('/api/posts').send({
                title: 'First Post',
                content: 'First post content',
                subredditId: subredditId,
            });

            const post2Response = await agent.post('/api/posts').send({
                title: 'Second Post',
                content: 'Second post content',
                subredditId: subredditId,
            });

            const post3Response = await agent.post('/api/posts').send({
                title: 'Third Post',
                content: 'Third post content',
                subredditId: subredditId,
            });

            // Step 4: Verify all posts are in the subreddit
            const allPosts = await Post.find({ subreddit: subredditId });
            expect(allPosts.length).toBe(3);

            // Step 5: Update subreddit details
            const updateResponse = await agent
                .put(`/api/subreddits/${subredditId}`)
                .send({
                    description: 'Updated description with more details',
                })
                .expect(200);

            expect(updateResponse.body.description).toBe('Updated description with more details');

            // Step 6: Verify the update persisted
            const getSubredditResponse = await agent
                .get(`/api/subreddits/${subredditId}`)
                .expect(200);

            expect(getSubredditResponse.body.description).toBe('Updated description with more details');
        });

        it('should handle subreddit deletion and verify cleanup', async () => {
            const agent = request.agent(app);

            // Setup: Create user and subreddit with posts
            await agent.post('/api/auth/signup').send({
                username: 'deleteowner',
                email: 'deleteowner@example.com',
                password: 'password123',
            });

            const subredditResponse = await agent.post('/api/subreddits').send({
                name: 'tobedeleted',
                description: 'This subreddit will be deleted',
            });

            const subredditId = subredditResponse.body._id;

            // Create posts in the subreddit
            await agent.post('/api/posts').send({
                title: 'Post 1',
                content: 'Content 1',
                subredditId: subredditId,
            });

            await agent.post('/api/posts').send({
                title: 'Post 2',
                content: 'Content 2',
                subredditId: subredditId,
            });

            // Verify posts exist
            const postsBeforeDelete = await Post.find({ subreddit: subredditId });
            expect(postsBeforeDelete.length).toBe(2);

            // Delete the subreddit
            const deleteResponse = await agent
                .delete(`/api/subreddits/${subredditId}`)
                .expect(200);

            expect(deleteResponse.body.message).toContain('removed');

            // Verify subreddit is deleted
            const deletedSubreddit = await Subreddit.findById(subredditId);
            expect(deletedSubreddit).toBeNull();

            // Note: Posts remain in database (business logic decision)
            // In a real application, you might want to cascade delete or mark posts as orphaned
        });
    });

    describe('Multi-User Subreddit Interaction', () => {
        it('should allow multiple users to post in same subreddit', async () => {
            const ownerAgent = request.agent(app);
            const user1Agent = request.agent(app);
            const user2Agent = request.agent(app);

            // Create owner and subreddit
            await ownerAgent.post('/api/auth/signup').send({
                username: 'subredditcreator',
                email: 'creator@example.com',
                password: 'password123',
            });

            const subredditResponse = await ownerAgent.post('/api/subreddits').send({
                name: 'communitysubreddit',
                description: 'A community subreddit',
            });

            const subredditId = subredditResponse.body._id;

            // Create other users
            await user1Agent.post('/api/auth/signup').send({
                username: 'contributor1',
                email: 'contributor1@example.com',
                password: 'password123',
            });

            await user2Agent.post('/api/auth/signup').send({
                username: 'contributor2',
                email: 'contributor2@example.com',
                password: 'password123',
            });

            // Each user creates a post
            await ownerAgent.post('/api/posts').send({
                title: 'Owner Post',
                content: 'Post by owner',
                subredditId: subredditId,
            });

            await user1Agent.post('/api/posts').send({
                title: 'User 1 Post',
                content: 'Post by user 1',
                subredditId: subredditId,
            });

            await user2Agent.post('/api/posts').send({
                title: 'User 2 Post',
                content: 'Post by user 2',
                subredditId: subredditId,
            });

            // Verify all posts are in the subreddit
            const allPosts = await Post.find({ subreddit: subredditId });
            expect(allPosts.length).toBe(3);

            // Verify posts have different authors
            const authors = allPosts.map(post => post.author.toString());
            const uniqueAuthors = new Set(authors);
            expect(uniqueAuthors.size).toBe(3);
        });

        it('should enforce authorization for subreddit management', async () => {
            const ownerAgent = request.agent(app);
            const otherUserAgent = request.agent(app);

            // Create owner and subreddit
            await ownerAgent.post('/api/auth/signup').send({
                username: 'owner',
                email: 'owner@example.com',
                password: 'password123',
            });

            const subredditResponse = await ownerAgent.post('/api/subreddits').send({
                name: 'privatesubreddit',
                description: 'Owner only management',
            });

            const subredditId = subredditResponse.body._id;

            // Create another user
            await otherUserAgent.post('/api/auth/signup').send({
                username: 'otheruser',
                email: 'other@example.com',
                password: 'password123',
            });

            // Other user tries to update the subreddit (should fail)
            const updateResponse = await otherUserAgent
                .put(`/api/subreddits/${subredditId}`)
                .send({
                    description: 'Hacked description',
                })
                .expect(401);

            expect(updateResponse.body.message).toContain('Not authorized');

            // Other user tries to delete the subreddit (should fail)
            const deleteResponse = await otherUserAgent
                .delete(`/api/subreddits/${subredditId}`)
                .expect(401);

            expect(deleteResponse.body.message).toContain('Not authorized');

            // Verify subreddit still exists with original description
            const subreddit = await Subreddit.findById(subredditId);
            expect(subreddit?.description).toBe('Owner only management');
        });
    });

    describe('Subreddit Discovery Flow', () => {
        it('should allow users to discover and view subreddits', async () => {
            const agent1 = request.agent(app);
            const agent2 = request.agent(app);

            // User 1 creates multiple subreddits
            await agent1.post('/api/auth/signup').send({
                username: 'creator1',
                email: 'creator1@example.com',
                password: 'password123',
            });

            await agent1.post('/api/subreddits').send({
                name: 'technology',
                description: 'Tech discussions',
            });

            await agent1.post('/api/subreddits').send({
                name: 'gaming',
                description: 'Gaming discussions',
            });

            // User 2 creates a subreddit
            await agent2.post('/api/auth/signup').send({
                username: 'creator2',
                email: 'creator2@example.com',
                password: 'password123',
            });

            await agent2.post('/api/subreddits').send({
                name: 'cooking',
                description: 'Cooking recipes',
            });

            // Anonymous user can view all subreddits
            const allSubredditsResponse = await request(app)
                .get('/api/subreddits')
                .expect(200);

            expect(allSubredditsResponse.body.length).toBeGreaterThanOrEqual(3);

            // Find the technology subreddit
            const techSubreddit = allSubredditsResponse.body.find(
                (sub: any) => sub.name === 'technology'
            );

            expect(techSubreddit).toBeDefined();

            // Anonymous user can view individual subreddit
            const singleSubredditResponse = await request(app)
                .get(`/api/subreddits/${techSubreddit._id}`)
                .expect(200);

            expect(singleSubredditResponse.body.name).toBe('technology');
            expect(singleSubredditResponse.body.description).toBe('Tech discussions');
        });
    });
});
