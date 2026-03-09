// src/components/courses/NoteEditor.jsx
import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill-new';  // ✅ Ye ab kaam karega
import 'react-quill-new/dist/quill.snow.css';  // ✅ CSS bhi kaam karega
import '../../styles/courses.css';

const NoteEditor = ({ course, note, onClose, onSave }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [color, setColor] = useState('#ffffff');
    const [tags, setTags] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (note) {
            setTitle(note.title || '');
            setContent(note.content || '');
            setColor(note.color || '#ffffff');
            setTags(note.tags?.join(', ') || '');
        } else {
            setTitle('');
            setContent('');
            setColor('#ffffff');
            setTags('');
        }
    }, [note]);

    // Simplified modules for better performance
    const modules = {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link', 'code-block'],
            ['clean']
        ],
    };

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike',
        'color', 'background',
        'list', 'bullet',
        'link', 'code-block'
    ];

    const colorOptions = [
        { value: '#ffffff', name: 'White' },
        { value: '#fff3cd', name: 'Light Yellow' },
        { value: '#d4edda', name: 'Light Green' },
        { value: '#cce5ff', name: 'Light Blue' },
        { value: '#f8d7da', name: 'Light Red' },
        { value: '#e2d5f5', name: 'Light Purple' },
    ];

    const handleSave = async () => {
        if (!title.trim()) {
            alert('Please enter a title');
            return;
        }

        if (!content.trim() || content === '<p><br></p>') {
            alert('Please write some content');
            return;
        }

        setSaving(true);
        
        const tagArray = tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);

        try {
            await onSave({
                title: title.trim(),
                content: content,
                color,
                tags: tagArray
            });
            onClose();
        } catch (error) {
            console.error('Failed to save note:', error);
            alert('Failed to save note');
        } finally {
            setSaving(false);
        }
    };

    const handleKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            handleSave();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="note-editor-modal" onClick={e => e.stopPropagation()}>
                <div className="editor-header">
                    <h2>
                        {note ? '✏️ Edit Note' : '📝 Create New Note'}
                        <span className="course-badge" style={{ backgroundColor: course?.color || '#667eea' }}>
                            {course?.icon || '📚'} {course?.title || 'Course'}
                        </span>
                    </h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="editor-title-section">
                    <input
                        type="text"
                        placeholder="Note title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="editor-title-input"
                        autoFocus
                        disabled={saving}
                        onKeyDown={handleKeyDown}
                    />
                </div>

                <div className="color-picker-section">
                    <label>Note Color:</label>
                    <div className="color-options-simple">
                        {colorOptions.map(option => (
                            <button
                                key={option.value}
                                className={`color-dot ${color === option.value ? 'selected' : ''}`}
                                style={{ backgroundColor: option.value }}
                                onClick={() => setColor(option.value)}
                                title={option.name}
                                disabled={saving}
                            />
                        ))}
                    </div>
                </div>

                <div className="tags-section">
                    <label>Tags (comma separated):</label>
                    <input
                        type="text"
                        placeholder="e.g., programming, python"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        className="tags-input"
                        disabled={saving}
                        onKeyDown={handleKeyDown}
                    />
                </div>

                <div className="editor-container">
                    <ReactQuill
                        theme="snow"
                        value={content}
                        onChange={setContent}
                        modules={modules}
                        formats={formats}
                        placeholder="Write your note here..."
                        readOnly={saving}
                    />
                </div>

                <div className="editor-stats">
                    <span>📊 {content.replace(/<[^>]*>/g, '').length} characters</span>
                    <span>📝 {content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length} words</span>
                </div>

                <div className="shortcuts-hint">
                    <span>⌨️ <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to save</span>
                </div>

                <div className="editor-actions">
                    <button className="cancel-btn" onClick={onClose} disabled={saving}>
                        Cancel
                    </button>
                    <button 
                        className="save-btn" 
                        onClick={handleSave}
                        disabled={!title.trim() || !content.trim() || content === '<p><br></p>' || saving}
                    >
                        {saving ? 'Saving...' : (note ? 'Update' : 'Create')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NoteEditor;