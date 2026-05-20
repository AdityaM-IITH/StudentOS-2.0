import jwt from 'jsonwebtoken';
import { Response } from 'express';

export const generateTokens = (userId: string) => {
    const accessToken = jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET || 'access_secret', {
        expiresIn: '15m',
    });

    const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET || 'refresh_secret', {
        expiresIn: '7d',
    });

    return { accessToken, refreshToken };
};

export const setTokenCookies = (res: Response, accessToken: string, refreshToken: string) => {
    res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};

export const clearTokenCookies = (res: Response) => {
    res.cookie('accessToken', '', { httpOnly: true, maxAge: 0 });
    res.cookie('refreshToken', '', { httpOnly: true, maxAge: 0 });
};
