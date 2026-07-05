// frontend/src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext, useRef } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionTimeoutAlert, setSessionTimeoutAlert] = useState(false);
    
    const inactivityTimeoutRef = useRef(null);
    
    // Inactivity timeout configuration (30 minutes)
    const INACTIVITY_LIMIT = 30 * 60 * 1000; 

    // Restore state from local storage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('pet_care_token');
        const storedUser = localStorage.getItem('pet_care_user');
        
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    // Session inactivity handler
    useEffect(() => {
        if (!token) return;

        const resetInactivityTimer = () => {
            if (inactivityTimeoutRef.current) {
                clearTimeout(inactivityTimeoutRef.current);
            }
            
            inactivityTimeoutRef.current = setTimeout(() => {
                logout(true); // Log out and flag as session timeout
            }, INACTIVITY_LIMIT);
        };

        // Listen to active user interactions
        const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
        events.forEach(event => window.addEventListener(event, resetInactivityTimer));
        
        // Start the initial timer
        resetInactivityTimer();

        return () => {
            if (inactivityTimeoutRef.current) {
                clearTimeout(inactivityTimeoutRef.current);
            }
            events.forEach(event => window.removeEventListener(event, resetInactivityTimer));
        };
    }, [token]);

    // Handle token expiration events dispatched from API service
    useEffect(() => {
        const handleAuthLogout = () => {
            logout(true);
        };
        window.addEventListener('auth-logout', handleAuthLogout);
        return () => window.removeEventListener('auth-logout', handleAuthLogout);
    }, []);

    const login = (newToken, newUser) => {
        localStorage.setItem('pet_care_token', newToken);
        localStorage.setItem('pet_care_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        setSessionTimeoutAlert(false);
    };

    const logout = (timedOut = false) => {
        localStorage.removeItem('pet_care_token');
        localStorage.removeItem('pet_care_user');
        setToken(null);
        setUser(null);
        if (inactivityTimeoutRef.current) {
            clearTimeout(inactivityTimeoutRef.current);
        }
        if (timedOut) {
            setSessionTimeoutAlert(true);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            loading,
            login,
            logout,
            sessionTimeoutAlert,
            setSessionTimeoutAlert
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
