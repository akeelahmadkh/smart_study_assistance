// src/components/courses/CourseDetail.jsx
import React, { useState, useEffect } from 'react';
import ChapterCard from './ChapterCard';
import CreateChapterModal from './CreateChapterModal';
import './CourseDetail.css';

const CourseDetail = ({ course, setSelectedChapter, navigateTo }) => {
    const [chapters, setChapters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterOption, setFilterOption] = useState('all');

    // Load chapters from localStorage instead of mock data
    useEffect(() => {
        loadChapters();
    }, [course._id]);

    const loadChapters = () => {
        try {
            setLoading(true);
            // Try to get chapters from localStorage
            const savedChapters = localStorage.getItem(`chapters_${course._id}`);
            
            if (savedChapters) {
                // Parse dates back to Date objects
                const parsed = JSON.parse(savedChapters).map(ch => ({
                    ...ch,
                    createdAt: new Date(ch.createdAt),
                    updatedAt: new Date(ch.updatedAt)
                }));
                setChapters(parsed);
            } else {
                // Start with empty array - NO MOCK DATA
                setChapters([]);
            }
        } catch (error) {
            console.error('Failed to load chapters:', error);
            setChapters([]);
        } finally {
            setLoading(false);
        }
    };

    // Save chapters to localStorage whenever they change
    useEffect(() => {
        if (!loading && chapters.length > 0) {
            localStorage.setItem(`chapters_${course._id}`, JSON.stringify(chapters));
        }
    }, [chapters, course._id, loading]);

    const handleCreateChapter = (chapterData) => {
        const newChapter = {
            _id: Date.now().toString(), // Temporary ID
            ...chapterData,
            notesCount: 0,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        setChapters([newChapter, ...chapters]);
        setShowCreateModal(false);
    };

    const handleDeleteChapter = (chapterId) => {
        if (!window.confirm('Delete this chapter? All notes inside will be deleted.')) return;
        
        // Filter out the deleted chapter
        const updatedChapters = chapters.filter(c => c._id !== chapterId);
        setChapters(updatedChapters);
        
        // Also clear any notes for this chapter from localStorage
        localStorage.removeItem(`notes_${chapterId}`);
    };

    const handleChapterClick = (chapter) => {
        console.log('Chapter clicked:', chapter); // Debug log
        setSelectedChapter(chapter);
        navigateTo('chapter-notebook', course, chapter);
    };

    // Filter and sort chapters
    const filteredChapters = chapters
        .filter(chapter =>
            chapter.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (chapter.description?.toLowerCase() || '').includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            if (filterOption === 'recent') {
                return new Date(b.updatedAt) - new Date(a.updatedAt);
            } else if (filterOption === 'most-notes') {
                return (b.notesCount || 0) - (a.notesCount || 0);
            }
            return 0;
        });

    // Calculate course stats
    const totalNotes = chapters.reduce((sum, ch) => sum + (ch.notesCount || 0), 0);
    const lastUpdated = chapters.length > 0 
        ? new Date(Math.max(...chapters.map(ch => new Date(ch.updatedAt || ch.createdAt))))
        : new Date(course.updatedAt || course.createdAt);

    return (
        <div className="course-detail-page">
            {/* Header */}
            <div className="detail-header">
                <button 
                    className="back-btn"
                    onClick={() => navigateTo('notes')}
                >
                    <span className="back-icon">←</span>
                    Back to Notes
                </button>
                
                <div className="course-header-info">
                    <div className="course-icon-large">{course.icon || '📚'}</div>
                    <div className="course-title-section">
                        <h1 className="course-title">{course.title}</h1>
                        {course.description && (
                            <p className="course-description">{course.description}</p>
                        )}
                    </div>
                </div>

                <button 
                    className="add-chapter-btn"
                    onClick={() => setShowCreateModal(true)}
                >
                    <span className="btn-icon">➕</span>
                    Add Chapter
                </button>
            </div>

            {/* Course Stats */}
            <div className="course-stats">
                <div className="stat-card">
                    <span className="stat-icon">📚</span>
                    <div className="stat-info">
                        <span className="stat-value">{chapters.length}</span>
                        <span className="stat-label">Chapters</span>
                    </div>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">📝</span>
                    <div className="stat-info">
                        <span className="stat-value">{totalNotes}</span>
                        <span className="stat-label">Total Notes</span>
                    </div>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">🕒</span>
                    <div className="stat-info">
                        <span className="stat-value">
                            {lastUpdated.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="stat-label">Last Updated</span>
                    </div>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="search-filter-bar">
                <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search chapters..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="filter-options">
                    <select 
                        className="filter-select"
                        value={filterOption}
                        onChange={(e) => setFilterOption(e.target.value)}
                    >
                        <option value="all">All Chapters</option>
                        <option value="recent">Recently Updated</option>
                        <option value="most-notes">Most Notes</option>
                    </select>
                </div>
            </div>

            {/* Chapters Grid */}
            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading chapters...</p>
                </div>
            ) : (
                <>
                    {filteredChapters.length === 0 ? (
                        <div className="empty-state">
                            {searchTerm ? (
                                <>
                                    <div className="empty-icon">🔍</div>
                                    <h3>No matching chapters</h3>
                                    <p>Try a different search term</p>
                                    <button 
                                        className="clear-search-btn"
                                        onClick={() => setSearchTerm('')}
                                    >
                                        Clear Search
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="empty-icon">📖</div>
                                    <h3>No chapters yet</h3>
                                    <p>Add your first chapter to start organizing your notes</p>
                                    <button 
                                        className="create-first-btn"
                                        onClick={() => setShowCreateModal(true)}
                                    >
                                        Add First Chapter
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="chapters-grid">
                            {filteredChapters.map(chapter => (
                                <ChapterCard
                                    key={chapter._id}
                                    chapter={chapter}
                                    onClick={() => handleChapterClick(chapter)}
                                    onDelete={() => handleDeleteChapter(chapter._id)}
                                />
                            ))}
                            
                            {/* Add Chapter Card */}
                            <div className="add-chapter-card" onClick={() => setShowCreateModal(true)}>
                                <div className="add-chapter-content">
                                    <div className="add-icon">➕</div>
                                    <h3>Add New Chapter</h3>
                                    <p>Create a new chapter in this course</p>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Create Chapter Modal */}
            {showCreateModal && (
                <CreateChapterModal
                    course={course}
                    onClose={() => setShowCreateModal(false)}
                    onCreate={handleCreateChapter}
                />
            )}
        </div>
    );
};

export default CourseDetail;