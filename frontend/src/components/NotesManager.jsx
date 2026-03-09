// src/components/NotesManager.jsx
import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';  // ✅ Sirf AnimatePresence rakha, motion hata diya
import { getCourses, createCourse, deleteCourse } from '../services/api';
import CourseCard from './courses/CourseCard';
import CreateCourseModal from './courses/CreateCourseModal';
import './NotesManager.css';

const NotesManager = ({ setCurrentPage, setSelectedCourse }) => {
    const [courses, setCourses] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [viewMode, setViewMode] = useState('grid');

    useEffect(() => {
        loadCourses();
    }, []);

    const loadCourses = async () => {
        try {
            const response = await getCourses();
            setCourses(response.data.data || []);
        } catch (error) {
            console.error('Failed to load courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCourse = async (courseData) => {
        try {
            const response = await createCourse(courseData);
            setCourses([response.data.data, ...courses]);
            setShowCreateModal(false);
        } catch (error) {
            console.error('Failed to create course:', error);
        }
    };

    const handleDeleteCourse = async (courseId) => {
        if (!window.confirm('Delete this course? All notes inside will be deleted.')) return;
        try {
            await deleteCourse(courseId);
            setCourses(courses.filter(c => c._id !== courseId));
        } catch (error) {
            console.error('Failed to delete course:', error);
        }
    };

    const filteredCourses = courses
        .filter(course =>
            course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (course.description?.toLowerCase() || '').includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
            return 0;
        });

    const totalNotes = courses.reduce((sum, c) => sum + (c.notesCount || 0), 0);

    if (loading) {
        return (
            <div className="loading-enhanced">
                <div className="loading-spinner"></div>
                <p>Loading your learning space...</p>
            </div>
        );
    }

    return (
        <div className="notes-manager-container">
            {/* Hero Section */}
            <div className="notes-hero">
                <div className="notes-hero-content">
                    <h1 className="notes-hero-title">📚 My Learning Space</h1>
                    <p className="notes-hero-subtitle">
                        Organize your knowledge, one course at a time
                    </p>
                </div>
                
                <div className="notes-hero-stats">
                    <div className="hero-stat">
                        <span className="hero-stat-value">{courses.length}</span>
                        <span className="hero-stat-label">Courses</span>
                    </div>
                    <div className="hero-stat-divider"></div>
                    <div className="hero-stat">
                        <span className="hero-stat-value">{totalNotes}</span>
                        <span className="hero-stat-label">Notes</span>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="notes-controls">
                <div className="search-section">
                    <div className="search-wrapper">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search courses..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input-enhanced"
                        />
                        {searchTerm && (
                            <button 
                                className="search-clear"
                                onClick={() => setSearchTerm('')}
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                <div className="controls-right">
                    <div className="sort-dropdown">
                        <select 
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="sort-select-enhanced"
                        >
                            <option value="newest">📅 Newest First</option>
                            <option value="oldest">📅 Oldest First</option>
                            <option value="alphabetical">🔤 A-Z</option>
                        </select>
                    </div>

                    <div className="view-toggle">
                        <button 
                            className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                            onClick={() => setViewMode('grid')}
                        >
                            ⊞
                        </button>
                        <button 
                            className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                            onClick={() => setViewMode('list')}
                        >
                            ☰
                        </button>
                    </div>

                    <button 
                        className="create-course-btn-enhanced"
                        onClick={() => setShowCreateModal(true)}
                    >
                        <span className="btn-icon">➕</span>
                        <span>New Course</span>
                    </button>
                </div>
            </div>

            {/* Courses Grid/List */}
            {filteredCourses.length === 0 ? (
                <div className="empty-state-enhanced">
                    {searchTerm ? (
                        <>
                            <div className="empty-icon-large">🔍</div>
                            <h3>No matching courses</h3>
                            <p>Try a different search term</p>
                            <button 
                                className="empty-action-btn"
                                onClick={() => setSearchTerm('')}
                            >
                                Clear Search
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="empty-icon-large">📚</div>
                            <h3>Start Your Learning Journey</h3>
                            <p>Create your first course to begin organizing your notes</p>
                            <button 
                                className="empty-action-btn primary"
                                onClick={() => setShowCreateModal(true)}
                            >
                                Create Your First Course
                            </button>
                        </>
                    )}
                </div>
            ) : (
                <div className={`courses-container ${viewMode === 'grid' ? 'grid-view' : 'list-view'}`}>
                    {filteredCourses.map(course => (
                        <div key={course._id}>
                            <CourseCard
                                course={course}
                                onClick={() => {
                                    setSelectedCourse(course);
                                    setCurrentPage('course-detail');
                                }}
                                onDelete={() => handleDeleteCourse(course._id)}
                                viewMode={viewMode}
                            />
                        </div>
                    ))}

                    {/* Add Course Card */}
                    <div 
                        className={`add-course-card-enhanced ${viewMode}`}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <div className="add-course-content-enhanced">
                            <div className="add-icon-large">➕</div>
                            <h3>Create New Course</h3>
                            <p>Start a new learning journey</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Course Modal */}
            {showCreateModal && (
                <CreateCourseModal
                    onClose={() => setShowCreateModal(false)}
                    onCreate={handleCreateCourse}
                />
            )}

            {/* Floating Action Button for Mobile */}
            <button 
                className="fab-notes"
                onClick={() => setShowCreateModal(true)}
            >
                <span>➕</span>
            </button>
        </div>
    );
};

export default NotesManager;