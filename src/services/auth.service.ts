// src/services/auth.service.ts

import type { User } from '../types/auth.types';
import { clearAccessToken, setAccessToken } from '../lib/authToken';
import { buildHeaders } from './http';

const API_URL = import.meta.env.VITE_API_URL;

interface LoginResponse {
    accessToken?: string;
    token?: string;
    access_token?: string;
}

export const authService = {
    /**
     * Retrieves the current authenticated user using the Bearer token
     * (or the Kerberos session when no token is set).
     */
    getCurrentUser: async (): Promise<User> => {
        const response = await fetch(`${API_URL}/Authentication/profile`, {
            method: 'GET',
            credentials: 'include', // Required for Kerberos
            headers: buildHeaders(),
        });

        if (response.status === 401) {
            clearAccessToken();
            throw new Error('UNAUTHORIZED');
        }

        if (response.status === 403) {
            throw new Error('FORBIDDEN');
        }

        if (!response.ok) {
            throw new Error('AUTH_CHECK_FAILED');
        }

        return response.json();
    },

    /**
     * Authenticates a user with email and password and stores the access token.
     */
    login: async (email: string, password: string): Promise<void> => {
        const response = await fetch(`${API_URL}/Authentication/login`, {
            method: 'POST',
            credentials: 'include',
            headers: buildHeaders(),
            body: JSON.stringify({ email, password }),
        });

        if (response.status === 401) {
            throw new Error('INVALID_CREDENTIALS');
        }

        if (response.status === 403) {
            throw new Error('FORBIDDEN');
        }

        if (!response.ok) {
            throw new Error('LOGIN_FAILED');
        }

        const data = (await response.json().catch(() => null)) as LoginResponse | null;
        const accessToken = data?.accessToken ?? data?.token ?? data?.access_token;

        if (!accessToken) {
            throw new Error('LOGIN_TOKEN_MISSING');
        }

        setAccessToken(accessToken);
    },
};
