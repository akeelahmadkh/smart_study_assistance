// src/components/Header.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

// Get environment variables
const APP_NAME = import.meta.env.VITE_APP_NAME || 'Study Assistant';
const ENABLE_CHAT = import.meta.env.VITE_ENABLE_CHAT === 'true';

const Header = ({ currentPage, setCurrentPage, navigateTo }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Navigation handler
    const handleNavigation = (page) => {
        if (navigateTo) {
            navigateTo(page);
        } else {
            setCurrentPage(page);
        }
        setMobileMenuOpen(false);
    };

    // Detect scroll for header shadow effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu on window resize
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Check if notes-related page is active
    const isNotesActive = () => {
        const notesPages = ['notes', 'course-detail', 'chapter-notebook', 'edit-note', 'new-note'];
        return notesPages.includes(currentPage);
    };

    return (
        <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
            <div className="header-container">
                {/* Logo Section */}
                <div className="logo-section" onClick={() => handleNavigation('dashboard')}>
                    <div className="logo-icon">📚</div>
                    <div className="logo-text">
                        <span className="logo-main">Smart</span>
                        <span className="logo-accent">{APP_NAME}</span>
                    </div>
                </div>

                {/* Desktop Navigation */}
                <nav className="nav-desktop">
                    <button 
                        className={`nav-btn ${currentPage === 'dashboard' ? 'active' : ''}`}
                        onClick={() => handleNavigation('dashboard')}
                    >
                        <span className="nav-icon">📊</span>
                        <span className="nav-label">Dashboard</span>
                        {currentPage === 'dashboard' && <span className="nav-active-indicator"></span>}
                    </button>
                    
                    <button 
                        className={`nav-btn ${isNotesActive() ? 'active' : ''}`}
                        onClick={() => handleNavigation('notes')}
                    >
                        <span className="nav-icon">📝</span>
                        <span className="nav-label">Notes</span>
                        {isNotesActive() && <span className="nav-active-indicator"></span>}
                    </button>
                    
                    <button 
                        className={`nav-btn ${currentPage === 'timer' ? 'active' : ''}`}
                        onClick={() => handleNavigation('timer')}
                    >
                        <span className="nav-icon">⏱️</span>
                        <span className="nav-label">Timer</span>
                        {currentPage === 'timer' && <span className="nav-active-indicator"></span>}
                    </button>
                    
                    {ENABLE_CHAT && (
                        <button 
                            className={`nav-btn ${currentPage === 'chat' ? 'active' : ''}`}
                            onClick={() => handleNavigation('chat')}
                        >
                            <span className="nav-icon">💬</span>
                            <span className="nav-label">AI Chat</span>
                            {currentPage === 'chat' && <span className="nav-active-indicator"></span>}
                            <span className="nav-badge">New</span>
                        </button>
                    )}
                </nav>

                {/* User Section */}
                <div className="user-section">
                    <div className="user-info" title={user?.name || 'User'}>
                        <div className="user-avatar">
                            {user?.name ? user.name.charAt(0).toUpperCase() : '👤'}
                        </div>
                        <span className="user-name">{user?.name?.split(' ')[0] || 'User'}</span>
                    </div>

                    <button 
                        onClick={toggleTheme} 
                        className="theme-toggle"
                        aria-label="Toggle theme"
                        title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                    >
                        <div className={`theme-icon ${theme === 'dark' ? 'dark' : 'light'}`}>
                            {theme === 'light' ? '🌙' : '☀️'}
                        </div>
                    </button>

                    <button 
                        onClick={logout} 
                        className="logout-btn"
                        aria-label="Logout"
                        title="Logout"
                    >
                        <span className="logout-icon">🚪</span>
                        <span className="logout-text">Logout</span>
                    </button>

                    {/* Mobile Menu Button */}
                    <button 
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        <div className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </button>
                </div>
            </div>

            {/* Mobile Navigation */}
            <div className={`nav-mobile ${mobileMenuOpen ? 'open' : ''}`}>
                <button 
                    className={`mobile-nav-btn ${currentPage === 'dashboard' ? 'active' : ''}`}
                    onClick={() => handleNavigation('dashboard')}
                >
                    <span className="nav-icon">📊</span>
                    <span className="nav-label">Dashboard</span>
                </button>
                
                <button 
                    className={`mobile-nav-btn ${isNotesActive() ? 'active' : ''}`}
                    onClick={() => handleNavigation('notes')}
                >
                    <span className="nav-icon">📝</span>
                    <span className="nav-label">Notes</span>
                </button>
                
                <button 
                    className={`mobile-nav-btn ${currentPage === 'timer' ? 'active' : ''}`}
                    onClick={() => handleNavigation('timer')}
                >
                    <span className="nav-icon">⏱️</span>
                    <span className="nav-label">Timer</span>
                </button>
                
                {ENABLE_CHAT && (
                    <button 
                        className={`mobile-nav-btn ${currentPage === 'chat' ? 'active' : ''}`}
                        onClick={() => handleNavigation('chat')}
                    >
                        <span className="nav-icon">💬</span>
                        <span className="nav-label">AI Chat</span>
                        <span className="mobile-nav-badge">New</span>
                    </button>
                )}
                
                <div className="mobile-user-info">
                    <div className="mobile-user-details">
                        <span className="mobile-user-name">{user?.name || 'User'}</span>
                        <span className="mobile-user-email">{user?.email || ''}</span>
                    </div>
                    <button 
                        onClick={() => {
                            logout();
                            setMobileMenuOpen(false);
                        }} 
                        className="mobile-logout-btn"
                    >
                        <span className="logout-icon">🚪</span>
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;