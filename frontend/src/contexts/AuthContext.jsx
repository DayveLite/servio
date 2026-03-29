'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '@/lib/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Initialize auth state
    useEffect(() => {
        const initAuth = async () => {
            try {
                const storedUser = localStorage.getItem('user');
                const accessToken = localStorage.getItem('accessToken');

                if (storedUser && accessToken) {
                    setUser(JSON.parse(storedUser));
                }
            } catch (error) {
                console.error('Auth init error:', error);
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    const register = useCallback(async (data) => {
        try {
            setError(null);
            const response = await authAPI.register(data);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.error?.message || 'Registration failed';
            setError(message);
            throw error;
        }
    }, []);

    const verifyEmail = useCallback(async (data) => {
        try {
            setError(null);
            const response = await authAPI.verifyEmail(data);
            const { user, accessToken } = response.data.data;

            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('accessToken', accessToken);
            setUser(user);

            return response.data;
        } catch (error) {
            const message = error.response?.data?.error?.message || 'Verification failed';
            setError(message);
            throw error;
        }
    }, []);

    const login = useCallback(async (data) => {
        try {
            setError(null);
            const response = await authAPI.login(data);
            const { user, accessToken } = response.data.data;

            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('accessToken', accessToken);
            setUser(user);

            return response.data;
        } catch (error) {
            const message = error.response?.data?.error?.message || 'Login failed';
            setError(message);
            throw error;
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
            setUser(null);
        }
    }, []);

    const resendVerification = useCallback(async (email) => {
        try {
            setError(null);
            const response = await authAPI.resendVerification({ email });
            return response.data;
        } catch (error) {
            const message = error.response?.data?.error?.message || 'Failed to resend verification';
            setError(message);
            throw error;
        }
    }, []);

    const value = {
        user,
        loading,
        error,
        isAuthenticated: !!user,
        register,
        verifyEmail,
        login,
        logout,
        resendVerification,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
