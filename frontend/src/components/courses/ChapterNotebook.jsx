// src/components/courses/ChapterNotebook.jsx
import React, { useState, useEffect, useRef } from 'react';
import NoteEditor from './NoteEditor';
import './ChapterNotebook.css';

const ChapterNotebook = ({ course, chapter,  onBack }) => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditor, setShowEditor] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterImportant, setFilterImportant] = useState(false);
    const [autoSaveStatus, setAutoSaveStatus] = useState('');
    const autoSaveTimer = useRef(null);

    // Load notes from localStorage - NO MOCK DATA
    useEffect(() => {
        loadNotes();
    }, [chapter._id]);

    const loadNotes = () => {
        try {
            setLoading(true);
            const savedNotes = localStorage.getItem(`notes_${chapter._id}`);
            
            if (savedNotes) {
                const parsed = JSON.parse(savedNotes).map(note => ({
                    ...note,
                    createdAt: new Date(note.createdAt),
                    updatedAt: new Date(note.updatedAt)
                }));
                setNotes(parsed);
                console.log('📝 Loaded notes:', parsed.length);
            } else {
                // ✅ IMPORTANT: Start with EMPTY array, no mock data
                setNotes([]);
                console.log('📝 No notes found for this chapter');
            }
        } catch (error) {
            console.error('Failed to load notes:', error);
            setNotes([]);
        } finally {
            setLoading(false);
        }
    };

    // Auto-save notes to localStorage
    useEffect(() => {
        if (notes.length > 0 && !loading) {
            if (autoSaveTimer.current) {
                clearTimeout(autoSaveTimer.current);
            }

            autoSaveTimer.current = setTimeout(() => {
                try {
                    localStorage.setItem(`notes_${chapter._id}`, JSON.stringify(notes));
                    setAutoSaveStatus('All changes saved ✓');
                    setTimeout(() => setAutoSaveStatus(''), 3000);
                } catch (error) {
                    console.error('Auto-save failed:', error);
                    setAutoSaveStatus('Save failed!');
                }
            }, 2000);
        } else if (notes.length === 0 && !loading) {
            // If no notes, clear localStorage for this chapter
            localStorage.removeItem(`notes_${chapter._id}`);
        }

        return () => {
            if (autoSaveTimer.current) {
                clearTimeout(autoSaveTimer.current);
            }
        };
    }, [notes, chapter._id, loading]);

    const handleCreateNote = (noteData) => {
        const newNote = {
            _id: Date.now().toString(),
            ...noteData,
            important: false,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        setNotes([newNote, ...notes]);
        setShowEditor(false);
        setAutoSaveStatus('Saving...');
    };

    const handleUpdateNote = (noteData) => {
        const updatedNotes = notes.map(n => 
            n._id === editingNote._id 
                ? { ...n, ...noteData, updatedAt: new Date() }
                : n
        );
        setNotes(updatedNotes);
        setEditingNote(null);
        setShowEditor(false);
        setAutoSaveStatus('Saving...');
    };

    const handleDeleteNote = (noteId) => {
        if (window.confirm('Delete this note?')) {
            const updatedNotes = notes.filter(n => n._id !== noteId);
            setNotes(updatedNotes);
            setAutoSaveStatus('Saving...');
            
            // If no notes left, remove from localStorage
            if (updatedNotes.length === 0) {
                localStorage.removeItem(`notes_${chapter._id}`);
            }
        }
    };

    const toggleImportant = (noteId) => {
        setNotes(notes.map(n => 
            n._id === noteId 
                ? { ...n, important: !n.important, updatedAt: new Date() }
                : n
        ));
        setAutoSaveStatus('Saving...');
    };

    const handleNoteClick = (note) => {
        console.log('📖 Opening note:', note.title);
        setEditingNote(note);
        setShowEditor(true);
    };

    // Filter notes
    const filteredNotes = notes
        .filter(note => {
            const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 note.content.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesImportant = filterImportant ? note.important : true;
            return matchesSearch && matchesImportant;
        })
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    // Format date
    const formatDate = (date) => {
        const now = new Date();
        const noteDate = new Date(date);
        const diffDays = Math.floor((now - noteDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return noteDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="chapter-notebook">
            {/* Header */}
            <div className="notebook-header">
                <div className="header-left">
                    <button className="back-btn" onClick={onBack}>
                        ← Back to Chapters
                    </button>
                    <div className="chapter-info">
                        <h1>{chapter.title}</h1>
                        <p className="course-name">{course.title}</p>
                    </div>
                </div>

                <div className="header-right">
                    <div className="auto-save-status">
                        {autoSaveStatus && (
                            <span className={`status ${autoSaveStatus.includes('failed') ? 'error' : 'success'}`}>
                                {autoSaveStatus}
                            </span>
                        )}
                    </div>
                    
                    <button 
                        className="create-note-btn"
                        onClick={() => {
                            setEditingNote(null);
                            setShowEditor(true);
                        }}
                    >
                        <span className="btn-icon">➕</span>
                        New Note
                    </button>
                </div>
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

                <div className="filter-options">
                    <label className="filter-checkbox">
                        <input
                            type="checkbox"
                            checked={filterImportant}
                            onChange={(e) => setFilterImportant(e.target.checked)}
                        />
                        <span className="checkbox-label">⭐ Show important only</span>
                    </label>
                </div>
            </div>

            {/* Notes Grid */}
            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading your notes...</p>
                </div>
            ) : (
                <>
                    {filteredNotes.length === 0 ? (
                        <div className="empty-state">
                            {searchTerm ? (
                                <>
                                    <div className="empty-icon">🔍</div>
                                    <h3>No matching notes</h3>
                                    <p>Try a different search term</p>
                                    <button 
                                        className="clear-btn"
                                        onClick={() => setSearchTerm('')}
                                    >
                                        Clear Search
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="empty-icon">📝</div>
                                    <h3>No notes yet</h3>
                                    <p>Create your first note for this chapter</p>
                                    <button 
                                        className="create-first-btn"
                                        onClick={() => {
                                            setEditingNote(null);
                                            setShowEditor(true);
                                        }}
                                    >
                                        Create First Note
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="notes-grid">
                            {filteredNotes.map(note => (
                                <div 
                                    key={note._id}
                                    className="note-card"
                                    style={{ backgroundColor: note.color || '#ffffff' }}
                                    onClick={() => handleNoteClick(note)}
                                >
                                    <div className="note-card-header">
                                        <h3 className="note-title">{note.title}</h3>
                                        <button
                                            className={`important-btn ${note.important ? 'active' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleImportant(note._id);
                                            }}
                                            title={note.important ? 'Remove important' : 'Mark important'}
                                        >
                                            {note.important ? '⭐' : '☆'}
                                        </button>
                                    </div>

                                    <div 
                                        className="note-preview"
                                        dangerouslySetInnerHTML={{ 
                                            __html: note.content.length > 200 
                                                ? note.content.substring(0, 200) + '...' 
                                                : note.content 
                                        }}
                                    />

                                    <div className="note-card-footer">
                                        <div className="note-tags">
                                            {note.tags?.map(tag => (
                                                <span key={tag} className="tag">#{tag}</span>
                                            ))}
                                        </div>
                                        <div className="note-meta">
                                            <span className="note-date">
                                                {formatDate(note.updatedAt)}
                                                {note.updatedAt !== note.createdAt && ' (edited)'}
                                            </span>
                                            <button
                                                className="delete-note-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteNote(note._id);
                                                }}
                                                title="Delete note"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Note Editor Modal */}
            {showEditor && (
                <NoteEditor
                    course={course}
                    chapter={chapter}
                    note={editingNote}
                    onClose={() => {
                        setShowEditor(false);
                        setEditingNote(null);
                    }}
                    onSave={editingNote ? handleUpdateNote : handleCreateNote}
                />
            )}
        </div>
    );
};

export default ChapterNotebook;