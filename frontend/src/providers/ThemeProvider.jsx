// src/providers/ThemeProvider.jsx
import React, { useState, useEffect } from 'react';
import { ThemeContext } from '../context/ThemeContext';

// Theme provider component
export const ThemeProvider = ({ children }) => {
    // Check for saved theme in localStorage or system preference
    const getInitialTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
            return savedTheme;
        }
        
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        
        return 'light';
    };

    const [theme, setTheme] = useState(getInitialTheme);
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem('theme', theme);
        window.dispatchEvent(new CustomEvent('themeChange', { detail: { theme } }));
    }, [theme]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const handleChange = (e) => {
            if (!localStorage.getItem('theme')) {
                setTheme(e.matches ? 'dark' : 'light');
            }
        };
        
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    const toggleTheme = () => {
        setIsTransitioning(true);
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
        setTimeout(() => {
            setIsTransitioning(false);
        }, 300);
    };

    const setThemeMode = (mode) => {
        if (mode === 'light' || mode === 'dark') {
            setIsTransitioning(true);
            setTheme(mode);
            setTimeout(() => {
                setIsTransitioning(false);
            }, 300);
        }
    };

    const colors = {
        light: {
            primary: '#667eea',
            secondary: '#764ba2',
            background: '#ffffff',
            surface: '#f7fafc',
            text: '#2d3748',
            textSecondary: '#718096',
            border: '#e2e8f0',
            success: '#48bb78',
            warning: '#fbbf24',
            error: '#f56565',
            card: '#ffffff',
            hover: '#edf2f7'
        },
        dark: {
            primary: '#667eea',
            secondary: '#9f7aea',
            background: '#1a202c',
            surface: '#2d3748',
            text: '#f7fafc',
            textSecondary: '#a0aec0',
            border: '#4a5568',
            success: '#48bb78',
            warning: '#fbbf24',
            error: '#f56565',
            card: '#2d3748',
            hover: '#4a5568'
        }
    };

    useEffect(() => {
        const root = document.documentElement;
        const vars = {
            '--bg-primary': colors[theme].background,
            '--bg-secondary': colors[theme].surface,
            '--text-primary': colors[theme].text,
            '--text-secondary': colors[theme].textSecondary,
            '--accent-primary': colors[theme].primary,
            '--accent-secondary': colors[theme].secondary,
            '--border-color': colors[theme].border,
            '--card-bg': colors[theme].card,
            '--hover-bg': colors[theme].hover
        };
        
        Object.entries(vars).forEach(([key, value]) => {
            root.style.setProperty(key, value);
        });
    }, [theme]);

    const value = {
        theme,
        toggleTheme,
        setThemeMode,
        isTransitioning,
        colors: colors[theme],
        isDark: theme === 'dark',
        isLight: theme === 'light'
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};