import Subreddit from '../../../models/Subreddit';
import { createTestUser } from '../../../test-utils/helpers';

describe('Subreddit Model', () => {
    describe('Subreddit Creation', () => {
        it('should create a subreddit with valid data', async () => {
            const user = await createTestUser();

            const subredditData = {
                name: 'testsubreddit',
                description: 'Test subreddit description',
                creator: user._id,
            };

            const subreddit = await Subreddit.create(subredditData);

            expect(subreddit.name).toBe(subredditData.name);
            expect(subreddit.description).toBe(subredditData.description);
            expect(subreddit.creator.toString()).toBe(user._id.toString());
            expect(subreddit._id).toBeDefined();
            expect(subreddit.createdAt).toBeDefined();
            expect(subreddit.updatedAt).toBeDefined();
        });

        it('should fail to create subreddit without required fields', async () => {
            const subredditData = {
                name: 'testsubreddit',
                // Missing description and creator
            };

            await expect(Subreddit.create(subredditData)).rejects.toThrow();
        });

        it('should fail to create subreddit without name', async () => {
            const user = await createTestUser();

            const subredditData = {
                description: 'Test description',
                creator: user._id,
            };

            await expect(Subreddit.create(subredditData)).rejects.toThrow();
        });

        it('should fail to create subreddit without description', async () => {
            const user = await createTestUser();

            const subredditData = {
                name: 'testsubreddit',
                creator: user._id,
            };

            await expect(Subreddit.create(subredditData)).rejects.toThrow();
        });

        it('should fail to create subreddit without creator', async () => {
            const subredditData = {
                name: 'testsubreddit',
                description: 'Test description',
            };

            await expect(Subreddit.create(subredditData)).rejects.toThrow();
        });

        it('should fail to create subreddit with duplicate name', async () => {
            const user = await createTestUser();

            const subredditData = {
                name: 'duplicatesubreddit',
                description: 'First subreddit',
                creator: user._id,
            };

            await Subreddit.create(subredditData);

            const duplicateSubreddit = {
                name: 'duplicatesubreddit',
                description: 'Second subreddit',
                creator: user._id,
            };

            await expect(Subreddit.create(duplicateSubreddit)).rejects.toThrow();
        });
    });

    describe('Subreddit Members', () => {
        it('should initialize with empty members array', async () => {
            const user = await createTestUser();

            const subreddit = await Subreddit.create({
                name: 'memberstest',
                description: 'Test description',
                creator: user._id,
            });

            expect(subreddit.members).toBeDefined();
            expect(Array.isArray(subreddit.members)).toBe(true);
            expect(subreddit.members.length).toBe(0);
        });

        it('should allow adding members', async () => {
            const creator = await createTestUser();
            const member = await createTestUser();

            const subreddit = await Subreddit.create({
                name: 'addmemberstest',
                description: 'Test description',
                creator: creator._id,
            });

            subreddit.members.push(member._id);
            await subreddit.save();

            expect(subreddit.members.length).toBe(1);
            expect(subreddit.members[0].toString()).toBe(member._id.toString());
        });

        it('should allow multiple members', async () => {
            const creator = await createTestUser();
            const member1 = await createTestUser();
            const member2 = await createTestUser();
            const member3 = await createTestUser();

            const subreddit = await Subreddit.create({
                name: 'multiplememberstest',
                description: 'Test description',
                creator: creator._id,
            });

            subreddit.members.push(member1._id, member2._id, member3._id);
            await subreddit.save();

            expect(subreddit.members.length).toBe(3);
        });
    });

    describe('Subreddit References', () => {
        it('should populate creator reference', async () => {
            const user = await createTestUser();

            const subreddit = await Subreddit.create({
                name: 'populatetest',
                description: 'Test description',
                creator: user._id,
            });

            const populatedSubreddit = await Subreddit.findById(subreddit._id).populate('creator');
            expect(populatedSubreddit?.creator).toBeDefined();
            expect((populatedSubreddit?.creator as any).username).toBe(user.username);
        });

        it('should populate members reference', async () => {
            const creator = await createTestUser();
            const member = await createTestUser();

            const subreddit = await Subreddit.create({
                name: 'populatememberstest',
                description: 'Test description',
                creator: creator._id,
                members: [member._id],
            });

            const populatedSubreddit = await Subreddit.findById(subreddit._id).populate('members');
            expect(populatedSubreddit?.members).toBeDefined();
            expect(populatedSubreddit?.members.length).toBe(1);
            expect((populatedSubreddit?.members[0] as any).username).toBe(member.username);
        });
    });
});
