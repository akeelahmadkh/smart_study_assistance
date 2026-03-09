// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './providers/AuthProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import StudyChat from './components/StudyChat';
import Timer from './components/Timer';  // ✅ ADDED Timer import
import NotesManager from './components/NotesManager';
import CourseDetail from './components/courses/CourseDetail';
import ChapterNotebook from './components/courses/ChapterNotebook';
import NoteEditor from './components/courses/NoteEditor';
import './App.css';

// Get app info from environment
const APP_NAME = import.meta.env.VITE_APP_NAME || 'Smart Study Assistant';
const APP_VERSION = import.meta.env.VITE_VERSION || '1.0.0';
const ENABLE_CHAT = import.meta.env.VITE_ENABLE_CHAT === 'true';

console.log(`🚀 ${APP_NAME} v${APP_VERSION} starting...`);
console.log(`💬 Chat feature: ${ENABLE_CHAT ? 'enabled' : 'disabled'}`);

function AppContent() {
    const { user, loading } = useAuth();
    const { theme } = useTheme();
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedChapter, setSelectedChapter] = useState(null);
    const [selectedNote, setSelectedNote] = useState(null);

    // Log auth state for debugging
    useEffect(() => {
        console.log('👤 Auth state - user:', user, 'loading:', loading);
    }, [user, loading]);

    // Handle navigation
    const navigateTo = (page, course = null, chapter = null, note = null) => {
        setCurrentPage(page);
        if (course) setSelectedCourse(course);
        if (chapter) setSelectedChapter(chapter);
        if (note) setSelectedNote(note);
    };

    // Show nothing while loading
    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading your study assistant...</p>
            </div>
        );
    }

    // Show login if not authenticated
    if (!user) {
        return <Login />;
    }

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard navigateTo={navigateTo} setCurrentPage={setCurrentPage} />;
            
            case 'notes':
                return (
                    <NotesManager 
                        setCurrentPage={setCurrentPage}
                        setSelectedCourse={setSelectedCourse}
                        navigateTo={navigateTo}
                    />
                );
            
            case 'course-detail':
                return selectedCourse ? (
                    <CourseDetail
                        course={selectedCourse}
                        setCurrentPage={setCurrentPage}
                        setSelectedChapter={setSelectedChapter}
                        navigateTo={navigateTo}
                    />
                ) : (
                    <div className="error-container">
                        <h2>❌ No course selected</h2>
                        <button onClick={() => navigateTo('notes')}>
                            Back to Notes
                        </button>
                    </div>
                );
            
            case 'chapter-notebook':
                return selectedChapter && selectedCourse ? (
                    <ChapterNotebook
                        course={selectedCourse}
                        chapter={selectedChapter}
                        navigateTo={navigateTo}
                        onBack={() => navigateTo('course-detail', selectedCourse)}
                        onEditNote={(note) => navigateTo('edit-note', selectedCourse, selectedChapter, note)}
                    />
                ) : (
                    <div className="error-container">
                        <h2>❌ No chapter selected</h2>
                        <button onClick={() => navigateTo('notes')}>
                            Back to Notes
                        </button>
                    </div>
                );
            
            case 'edit-note':
                return selectedCourse && selectedChapter ? (
                    <NoteEditor
                        course={selectedCourse}
                        chapter={selectedChapter}
                        note={selectedNote}
                        onClose={() => navigateTo('chapter-notebook', selectedCourse, selectedChapter)}
                        onSave={() => navigateTo('chapter-notebook', selectedCourse, selectedChapter)}
                    />
                ) : (
                    <div className="error-container">
                        <h2>❌ Cannot edit note</h2>
                        <button onClick={() => navigateTo('notes')}>
                            Back to Notes
                        </button>
                    </div>
                );
            
            case 'new-note':
                return selectedCourse && selectedChapter ? (
                    <NoteEditor
                        course={selectedCourse}
                        chapter={selectedChapter}
                        onClose={() => navigateTo('chapter-notebook', selectedCourse, selectedChapter)}
                        onSave={() => navigateTo('chapter-notebook', selectedCourse, selectedChapter)}
                    />
                ) : (
                    <div className="error-container">
                        <h2>❌ Select a chapter first</h2>
                        <button onClick={() => navigateTo('notes')}>
                            Back to Notes
                        </button>
                    </div>
                );
            
            case 'timer':
                return <Timer />;  // ✅ UPDATED - Now using actual Timer component
            
            case 'chat':
                return ENABLE_CHAT ? (
                    <StudyChat />
                ) : (
                    <div className="disabled-feature">
                        <h2>💬 Chat Feature Disabled</h2>
                        <p>Please enable chat in your environment variables.</p>
                        <button 
                            className="back-btn"
                            onClick={() => navigateTo('dashboard')}
                        >
                            ← Back to Dashboard
                        </button>
                    </div>
                );
            
            default:
                return <Dashboard navigateTo={navigateTo} setCurrentPage={setCurrentPage} />;
        }
    };

    return (
        <div className={`app ${theme}`}>
            <Header 
                currentPage={currentPage} 
                setCurrentPage={setCurrentPage}
                navigateTo={navigateTo}
            />
            <main className="main-content">
                {renderPage()}
            </main>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <AuthProvider>
                    <AppContent />
                </AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
}

export default App;