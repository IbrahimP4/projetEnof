import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('ged_user');
        if (stored) {
            setUser(JSON.parse(stored));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const data = await authService.login(email, password);
        setUser(data.user);
        localStorage.setItem('ged_user', JSON.stringify(data.user));
        localStorage.setItem('ged_token', data.token);
        return data;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('ged_user');
        localStorage.removeItem('ged_token');
    };

    const register = async (name, email, password) => {
        const data = await authService.register(name, email, password);
        setUser(data.user);
        localStorage.setItem('ged_user', JSON.stringify(data.user));
        localStorage.setItem('ged_token', data.token);
        return data;
    };

    if (loading) return null;

    return (
        <AuthContext.Provider value={{ user, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
}
