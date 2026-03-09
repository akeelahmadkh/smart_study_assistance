// src/components/courses/CourseNotebook.jsx
import React, { useState, useEffect } from 'react';
import { getCourseNotes, createCourseNote, deleteCourseNote } from '../../services/api';
import NoteCard from './NoteCard';
import NoteEditor from './NoteEditor';
import '../../styles/courses.css';

const CourseNotebook = ({ course,  onBack, onEditNote }) => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditor, setShowEditor] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // newest, oldest, title

    useEffect(() => {
        loadNotes();
    }, [course._id]);

    const loadNotes = async () => {
        try {
            setLoading(true);
            const response = await getCourseNotes(course._id);
            setNotes(response.data.data || []);
        } catch (error) {
            console.error('Failed to load notes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNote = async (noteData) => {
        try {
            const response = await createCourseNote(course._id, noteData);
            setNotes([response.data.data, ...notes]);
            setShowEditor(false);
        } catch (error) {
            console.error('Failed to create note:', error);
        }
    };

    const handleDeleteNote = async (noteId) => {
        if (!window.confirm('Delete this note?')) return;
        
        try {
            await deleteCourseNote(course._id, noteId);
            setNotes(notes.filter(n => n._id !== noteId));
        } catch (error) {
            console.error('Failed to delete note:', error);
        }
    };

    // Filter and sort notes
    const filteredNotes = notes
        .filter(note => 
            note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            note.content.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'title') return a.title.localeCompare(b.title);
            return 0;
        });

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading notes...</p>
            </div>
        );
    }

    return (
        <div className="course-notebook">
            {/* Header */}
            <div className="notebook-header">
                <button className="back-btn" onClick={onBack}>
                    <span className="back-icon">←</span>
                    Back to Courses
                </button>
                
                <div className="course-info">
                    <span className="course-icon-large">{course.icon || '📚'}</span>
                    <div className="course-details">
                        <h1>{course.title}</h1>
                        <p className="course-description">{course.description || 'No description'}</p>
                    </div>
                </div>

                <button 
                    className="create-note-btn"
                    onClick={() => setShowEditor(true)}
                >
                    <span className="btn-icon">➕</span>
                    New Note
                </button>
            </div>

            {/* Search and Filter Bar */}
            <div className="notebook-controls">
                <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search notes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                
                <div className="sort-controls">
                    <label>Sort by:</label>
                    <select 
                        value={sortBy} 
                        onChange={(e) => setSortBy(e.target.value)}
                        className="sort-select"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="title">Title A-Z</option>
                    </select>
                </div>
            </div>

            {/* Notes Stats */}
            {filteredNotes.length > 0 && (
                <div className="notes-stats">
                    <span className="notes-count">
                        📝 {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}
                    </span>
                    {searchTerm && (
                        <span className="search-stats">
                            (filtered from {notes.length} total)
                        </span>
                    )}
                </div>
            )}

            {/* Notes Grid */}
            {filteredNotes.length === 0 ? (
                <div className="empty-notes">
                    {searchTerm ? (
                        <>
                            <div className="empty-icon">🔍</div>
                            <h3>No matching notes</h3>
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
                            <div className="empty-icon">📝</div>
                            <h3>No notes yet</h3>
                            <p>Create your first note for {course.title}</p>
                            <button 
                                className="create-first-btn"
                                onClick={() => setShowEditor(true)}
                            >
                                Create Your First Note
                            </button>
                        </>
                    )}
                </div>
            ) : (
                <div className="notes-grid">
                    {filteredNotes.map(note => (
                        <NoteCard
                            key={note._id}
                            note={note}
                            onEdit={() => onEditNote(note)}
                            onDelete={() => handleDeleteNote(note._id)}
                        />
                    ))}
                </div>
            )}

            {/* Note Editor Modal */}
            {showEditor && (
                <NoteEditor
                    course={course}
                    onClose={() => setShowEditor(false)}
                    onSave={handleCreateNote}
                />
            )}
        </div>
    );
};

export default CourseNotebook;