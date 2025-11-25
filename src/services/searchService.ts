import esClient from '../config/elasticsearch';

export const indexUser = async (user: any) => {
    try {
        await esClient.index({
            index: 'users',
            id: user._id.toString(),
            body: {
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Error indexing user:', error);
    }
};

export const indexSubreddit = async (subreddit: any) => {
    try {
        await esClient.index({
            index: 'subreddits',
            id: subreddit._id.toString(),
            body: {
                name: subreddit.name,
                description: subreddit.description,
            },
        });
    } catch (error) {
        console.error('Error indexing subreddit:', error);
    }
};

export const indexPost = async (post: any) => {
    try {
        await esClient.index({
            index: 'posts',
            id: post._id.toString(),
            body: {
                title: post.title,
                content: post.content,
                subreddit: post.subreddit,
                author: post.author,
            },
        });
    } catch (error) {
        console.error('Error indexing post:', error);
    }
};

export const removeUser = async (userId: string) => {
    try {
        await esClient.delete({
            index: 'users',
            id: userId,
        });
    } catch (error) {
        console.error('Error removing user from index:', error);
    }
};

export const removeSubreddit = async (subredditId: string) => {
    try {
        await esClient.delete({
            index: 'subreddits',
            id: subredditId,
        });
    } catch (error) {
        console.error('Error removing subreddit from index:', error);
    }
};

export const removePost = async (postId: string) => {
    try {
        await esClient.delete({
            index: 'posts',
            id: postId,
        });
    } catch (error) {
        console.error('Error removing post from index:', error);
    }
};

export const searchAll = async (query: string) => {
    try {
        const result = await esClient.search({
            index: ['users', 'subreddits', 'posts'],
            query: {
                multi_match: {
                    query: query,
                    fields: ['username', 'name', 'description', 'title', 'content'],
                },
            },
        });
        return result.hits.hits;
    } catch (error) {
        console.error('Error searching:', error);
        return [];
    }
};
