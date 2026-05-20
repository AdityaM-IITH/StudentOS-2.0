import { Request, Response } from 'express';
import { User } from '../models/User';
import { generateTokens, setTokenCookies, clearTokenCookies } from '../utils/jwt';
import jwt from 'jsonwebtoken';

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
        const { email, password, name } = req.body;
        
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ email, passwordHash: password, name });
        
        const { accessToken, refreshToken } = generateTokens(user.id);
        setTokenCookies(res, accessToken, refreshToken);

        res.status(201).json(userPayload(user));
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error', error: (error as Error).message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user || user.passwordHash !== password) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const { accessToken, refreshToken } = generateTokens(user.id);
        setTokenCookies(res, accessToken, refreshToken);

        res.status(200).json(userPayload(user));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

export const updateProfile = async (req: Request, res: Response) => {
    try {
        // @ts-ignore
        const userId = req.userId;
        const { leetcodeUsername, codeforcesUsername, githubUsername } = req.body;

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

        res.status(200).json(userPayload(user));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

export const logout = (req: Request, res: Response) => {
    clearTokenCookies(res);
    res.status(200).json({ message: 'Logged out successfully' });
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
        res.status(200).json({ message: 'Token refreshed' });
    } catch (error) {
        return res.status(401).json({ message: 'Not authorized, refresh token failed' });
    }
};
