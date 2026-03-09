// src/providers/AuthProvider.jsx
import React, { useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        console.log('🟡 AuthProvider mounted, token:', token ? 'present' : 'none');
        const loadUser = async () => {
            if (token) {
                try {
                    console.log('🟡 Loading user with token');
                    const response = await api.get('/auth/me');
                    console.log('✅ User loaded:', response.data);
                    setUser(response.data.user);
                    setError(null);
                } catch (err) {
                    console.error('❌ Failed to load user:', err.response?.data || err.message);
                    localStorage.removeItem('token');
                    setToken(null);
                    setError('Session expired. Please login again.');
                }
            }
            setLoading(false);
        };

        loadUser();
    }, [token]);

    const login = async (email, password) => {
        try {
            console.log('🟡 Login attempt for:', email);
            setError(null);
            
            const response = await api.post('/auth/login', { email, password });
            console.log('✅ Login response:', response.data);
            
            const { token: newToken, user: userData } = response.data;
            
            console.log('🟡 Setting token in localStorage');
            localStorage.setItem('token', newToken);
            
            console.log('🟡 Updating state with user:', userData);
            setToken(newToken);
            setUser(userData);
            
            console.log('✅ Login successful, user state updated');
            return { success: true };
        } catch (err) {
            console.error('❌ Login error:', err.response?.data || err.message);
            const errorMessage = err.response?.data?.message || 'Login failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const register = async (name, email, password) => {
        try {
            console.log('🟡 Register attempt for:', email);
            setError(null);
            
            const response = await api.post('/auth/register', { name, email, password });
            console.log('✅ Register response:', response.data);
            
            const { token: newToken, user: userData } = response.data;
            
            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(userData);
            return { success: true };
        } catch (err) {
            console.error('❌ Register error:', err.response?.data || err.message);
            const errorMessage = err.response?.data?.message || 'Registration failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        console.log('🟡 Logging out');
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setError(null);
    };

    const clearError = () => {
        setError(null);
    };

    const value = {
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        clearError,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};