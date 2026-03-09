// src/components/ThemeToggle.jsx
import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
    const { theme, toggleTheme, isTransitioning } = useTheme();

    return (
        <button 
            onClick={toggleTheme}
            className={`theme-toggle ${isTransitioning ? 'transitioning' : ''}`}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? (
                <>
                    <span className="icon">🌙</span>
                    <span className="text">Dark Mode</span>
                </>
            ) : (
                <>
                    <span className="icon">☀️</span>
                    <span className="text">Light Mode</span>
                </>
            )}
        </button>
    );
};

export default ThemeToggle;