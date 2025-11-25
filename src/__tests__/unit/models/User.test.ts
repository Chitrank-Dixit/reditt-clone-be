import User from '../../../models/User';

describe('User Model', () => {
    describe('User Creation', () => {
        it('should create a user with valid data', async () => {
            const userData = {
                username: 'testuser',
                email: 'test@example.com',
                password: 'password123',
            };

            const user = await User.create(userData);

            expect(user.username).toBe(userData.username);
            expect(user.email).toBe(userData.email);
            expect(user.password).not.toBe(userData.password); // Password should be hashed
            expect(user._id).toBeDefined();
            expect(user.createdAt).toBeDefined();
            expect(user.updatedAt).toBeDefined();
        });

        it('should fail to create user without required fields', async () => {
            const userData = {
                username: 'testuser',
                // Missing email and password
            };

            await expect(User.create(userData)).rejects.toThrow();
        });

        it('should fail to create user with duplicate email', async () => {
            const userData = {
                username: 'testuser1',
                email: 'duplicate@example.com',
                password: 'password123',
            };

            await User.create(userData);

            const duplicateUser = {
                username: 'testuser2',
                email: 'duplicate@example.com',
                password: 'password456',
            };

            await expect(User.create(duplicateUser)).rejects.toThrow();
        });

        it('should fail to create user with duplicate username', async () => {
            const userData = {
                username: 'duplicateuser',
                email: 'test1@example.com',
                password: 'password123',
            };

            await User.create(userData);

            const duplicateUser = {
                username: 'duplicateuser',
                email: 'test2@example.com',
                password: 'password456',
            };

            await expect(User.create(duplicateUser)).rejects.toThrow();
        });
    });

    describe('Password Hashing', () => {
        it('should hash password before saving', async () => {
            const plainPassword = 'mySecurePassword123';
            const user = await User.create({
                username: 'hashtest',
                email: 'hash@example.com',
                password: plainPassword,
            });

            expect(user.password).toBeDefined();
            expect(user.password).not.toBe(plainPassword);
            expect(user.password!.length).toBeGreaterThan(plainPassword.length);
        });

        it('should not rehash password if not modified', async () => {
            const user = await User.create({
                username: 'norehash',
                email: 'norehash@example.com',
                password: 'password123',
            });

            const originalHash = user.password;
            user.username = 'updatedusername';
            await user.save();

            expect(user.password).toBe(originalHash);
        });
    });

    describe('Password Matching', () => {
        it('should correctly match valid password', async () => {
            const plainPassword = 'correctPassword123';
            const user = await User.create({
                username: 'matchtest',
                email: 'match@example.com',
                password: plainPassword,
            });

            const isMatch = await (user as any).matchPassword(plainPassword);
            expect(isMatch).toBe(true);
        });

        it('should reject invalid password', async () => {
            const user = await User.create({
                username: 'rejecttest',
                email: 'reject@example.com',
                password: 'correctPassword123',
            });

            const isMatch = await (user as any).matchPassword('wrongPassword');
            expect(isMatch).toBe(false);
        });
    });

    describe('User Relationships', () => {
        it('should initialize with empty followers array', async () => {
            const user = await User.create({
                username: 'relationtest',
                email: 'relation@example.com',
                password: 'password123',
            });

            expect(user.followers).toBeDefined();
            expect(Array.isArray(user.followers)).toBe(true);
            expect(user.followers.length).toBe(0);
        });

        it('should initialize with empty following array', async () => {
            const user = await User.create({
                username: 'followingtest',
                email: 'following@example.com',
                password: 'password123',
            });

            expect(user.following).toBeDefined();
            expect(Array.isArray(user.following)).toBe(true);
            expect(user.following.length).toBe(0);
        });

        it('should initialize with empty blockedUsers array', async () => {
            const user = await User.create({
                username: 'blocktest',
                email: 'block@example.com',
                password: 'password123',
            });

            expect(user.blockedUsers).toBeDefined();
            expect(Array.isArray(user.blockedUsers)).toBe(true);
            expect(user.blockedUsers.length).toBe(0);
        });
    });

    describe('Google OAuth Users', () => {
        it('should create user with googleId and without password', async () => {
            const user = await User.create({
                username: 'googleuser',
                email: 'google@example.com',
                googleId: 'google123456',
            });

            expect(user.googleId).toBe('google123456');
            expect(user.password).toBeUndefined();
        });

        it('should allow unique googleId', async () => {
            await User.create({
                username: 'googleuser1',
                email: 'google1@example.com',
                googleId: 'unique123',
            });

            const user2 = await User.create({
                username: 'googleuser2',
                email: 'google2@example.com',
                googleId: 'unique456',
            });

            expect(user2.googleId).toBe('unique456');
        });
    });
});
