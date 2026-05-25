import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { User } from '../models/User';
import { generateTokens, setTokenCookies, clearTokenCookies } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth';
import jwt from 'jsonwebtoken';

// --- Zod Validation Schemas (Fix #4: Input Validation) ---
const registerSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    name: z.string().min(1, 'Name is required').max(100),
});

const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
    leetcodeUsername: z.string().max(100).optional(),
    codeforcesUsername: z.string().max(100).optional(),
    githubUsername: z.string().max(100).optional(),
});

const userPayload = (user: any) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    leetcodeUsername: user.leetcodeUsername || '',
    codeforcesUsername: user.codeforcesUsername || '',
    githubUsername: user.githubUsername || '',
});

export const register = async (req: Request, res: Response) => {
    try {
        // Fix #4: Validate input with Zod
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ message: 'Validation error', errors: parsed.error.flatten().fieldErrors });
        }
        const { email, password, name } = parsed.data;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Fix #1: Hash password with bcrypt before storing
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = await User.create({ email, passwordHash: hashedPassword, name });
        
        const { accessToken, refreshToken } = generateTokens(user.id);
        setTokenCookies(res, accessToken, refreshToken);

        return res.status(201).json(userPayload(user));
    } catch (error) {
        console.error('Registration error:', error);
        // Fix #5: Added return
        return res.status(500).json({ message: 'Server error', error: (error as Error).message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        // Fix #4: Validate input with Zod
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ message: 'Validation error', errors: parsed.error.flatten().fieldErrors });
        }
        const { email, password } = parsed.data;
        
        const user = await User.findOne({ email });

        // Fix #1: Use bcrypt.compare instead of plaintext comparison
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Support both bcrypt hashed and legacy plain-text passwords
        let isMatch = false;
        if (user.passwordHash.startsWith('$2')) {
            // Bcrypt hash — normal comparison
            isMatch = await bcrypt.compare(password, user.passwordHash);
        } else {
            // Legacy plain-text password (pre-bcrypt migration)
            isMatch = user.passwordHash === password;
            if (isMatch) {
                // Auto-upgrade to bcrypt
                const salt = await bcrypt.genSalt(10);
                user.passwordHash = await bcrypt.hash(password, salt);
                await user.save();
            }
        }
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const { accessToken, refreshToken } = generateTokens(user.id);
        setTokenCookies(res, accessToken, refreshToken);

        return res.status(200).json(userPayload(user));
    } catch (error) {
        // Fix #5: Added return
        return res.status(500).json({ message: 'Server error', error });
    }
};

// Fix #2: Use AuthRequest instead of Request, removed @ts-ignore
export const updateProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;

        // Fix #4: Validate input with Zod
        const parsed = updateProfileSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ message: 'Validation error', errors: parsed.error.flatten().fieldErrors });
        }
        const { leetcodeUsername, codeforcesUsername, githubUsername } = parsed.data;

        if (leetcodeUsername) {
            const lcRes = await fetch('https://leetcode.com/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: `query { matchedUser(username: "${leetcodeUsername}") { username } }` })
            });
            const lcData = await lcRes.json();
            if (!lcData?.data?.matchedUser) {
                return res.status(400).json({ message: `LeetCode user '${leetcodeUsername}' does not exist.` });
            }
        }

        if (codeforcesUsername) {
            const cfRes = await fetch(`https://codeforces.com/api/user.info?handles=${codeforcesUsername}`);
            const cfData = await cfRes.json();
            if (cfData.status !== 'OK') {
                return res.status(400).json({ message: `Codeforces user '${codeforcesUsername}' does not exist.` });
            }
        }

        if (githubUsername) {
            const ghRes = await fetch(`https://api.github.com/users/${githubUsername}`);
            if (!ghRes.ok) {
                return res.status(400).json({ message: `GitHub user '${githubUsername}' does not exist.` });
            }
        }

        const user = await User.findByIdAndUpdate(
            userId,
            {
                ...(leetcodeUsername !== undefined && { leetcodeUsername }),
                ...(codeforcesUsername !== undefined && { codeforcesUsername }),
                ...(githubUsername !== undefined && { githubUsername }),
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json(userPayload(user));
    } catch (error) {
        // Fix #5: Added return
        return res.status(500).json({ message: 'Server error', error });
    }
};

export const logout = (req: Request, res: Response) => {
    clearTokenCookies(res);
    return res.status(200).json({ message: 'Logged out successfully' });
};

export const refreshToken = (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken;
    
    if (!refreshToken) {
        return res.status(401).json({ message: 'Not authorized, no refresh token' });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refresh_secret') as { userId: string };
        const tokens = generateTokens(decoded.userId);
        
        setTokenCookies(res, tokens.accessToken, tokens.refreshToken);
        return res.status(200).json({ message: 'Token refreshed' });
    } catch (error) {
        return res.status(401).json({ message: 'Not authorized, refresh token failed' });
    }
};
