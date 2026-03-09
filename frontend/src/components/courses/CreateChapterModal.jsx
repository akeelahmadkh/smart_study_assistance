// src/components/courses/CreateChapterModal.jsx
import React, { useState } from 'react';
import './CreateChapterModal.css';

const CreateChapterModal = ({ course, onClose, onCreate }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState('📄');
    const [color, setColor] = useState('#667eea');

    // Icon options for chapters
    const iconOptions = [
        '📄', '📘', '📗', '📕', '📙', '📓', '📔', '📒', 
        '📑', '🔖', '📝', '📋', '📊', '📈', '📉', 
        '🔍', '🔎', '⚙️', '🔧', '🛠️', '💡', '🧠',
        '📚', '🔬', '🧪', '💻', '🖥️', '📱', '🤖'
    ];

    // Color options
    const colorOptions = [
        '#667eea', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6',
        '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
        '#06b6d4', '#d946ef', '#f43f5e', '#64748b', '#0ea5e9'
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) {
            alert('Please enter a chapter title');
            return;
        }

        onCreate({
            title: title.trim(),
            description: description.trim(),
            icon,
            color
        });
        
        // Reset form
        setTitle('');
        setDescription('');
        setIcon('📄');
        setColor('#667eea');
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="create-chapter-modal" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <h2>
                        <span className="header-icon">📖</span>
                        Add New Chapter
                    </h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {/* Course Info */}
                <div className="course-info-banner">
                    <span className="course-icon">{course?.icon || '📚'}</span>
                    <div className="course-details">
                        <span className="course-label">Course</span>
                        <span className="course-name">{course?.title || 'Selected Course'}</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Title Input */}
                    <div className="form-group">
                        <label htmlFor="chapter-title">
                            Chapter Title <span className="required">*</span>
                        </label>
                        <input
                            id="chapter-title"
                            type="text"
                            placeholder="e.g., Introduction to Programming"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            autoFocus
                            required
                        />
                        <small className="input-hint">
                            Give your chapter a clear, descriptive title
                        </small>
                    </div>

                    {/* Description Input */}
                    <div className="form-group">
                        <label htmlFor="chapter-description">
                            Description <span className="optional">(optional)</span>
                        </label>
                        <textarea
                            id="chapter-description"
                            placeholder="What will this chapter cover? Briefly describe the topics..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="3"
                        />
                    </div>

                    {/* Icon Selection */}
                    <div className="form-group">
                        <label>Chapter Icon</label>
                        <div className="icon-grid">
                            {iconOptions.map(ic => (
                                <button
                                    key={ic}
                                    type="button"
                                    className={`icon-option ${icon === ic ? 'selected' : ''}`}
                                    onClick={() => setIcon(ic)}
                                    title={`Select icon ${ic}`}
                                >
                                    {ic}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Color Selection */}
                    <div className="form-group">
                        <label>Accent Color</label>
                        <div className="color-grid">
                            {colorOptions.map(c => (
                                <button
                                    key={c}
                                    type="button"
                                    className={`color-option ${color === c ? 'selected' : ''}`}
                                    style={{ backgroundColor: c }}
                                    onClick={() => setColor(c)}
                                    title={`Select color ${c}`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Preview Section */}
                    {(title || description || icon || color) && (
                        <div className="preview-section">
                            <h4>Preview</h4>
                            <div className="chapter-preview-card" style={{ borderLeftColor: color }}>
                                <div className="preview-icon">{icon}</div>
                                <div className="preview-content">
                                    <h5>{title || 'Chapter Title'}</h5>
                                    <p>{description || 'Chapter description will appear here...'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="modal-actions">
                        <button 
                            type="button" 
                            className="cancel-btn"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="create-btn"
                            disabled={!title.trim()}
                        >
                            <span className="btn-icon">➕</span>
                            Create Chapter
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateChapterModal;