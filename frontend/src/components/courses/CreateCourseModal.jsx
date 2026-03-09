// src/components/courses/CreateCourseModal.jsx
import React, { useState } from 'react';

const CreateCourseModal = ({ onClose, onCreate }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState('📚');
    const [color, setColor] = useState('#667eea');

    const icons = ['📚', '📘', '📗', '📕', '📙', '💻', '🧮', '🔬', '🌍', '🎨', '🎵', '🏛️'];

    const colors = [
        '#667eea', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', 
        '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        
        onCreate({
            title: title.trim(),
            description: description.trim(),
            icon,
            color
        });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Create New Course</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Course Title *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Computer Science 101"
                            autoFocus
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description (optional)</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this course about?"
                            rows="3"
                        />
                    </div>

                    <div className="form-group">
                        <label>Course Icon</label>
                        <div className="icon-selector">
                            {icons.map(ic => (
                                <button
                                    key={ic}
                                    type="button"
                                    className={`icon-option ${icon === ic ? 'selected' : ''}`}
                                    onClick={() => setIcon(ic)}
                                >
                                    {ic}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Course Color</label>
                        <div className="color-selector">
                            {colors.map(c => (
                                <button
                                    key={c}
                                    type="button"
                                    className={`color-option ${color === c ? 'selected' : ''}`}
                                    style={{ backgroundColor: c }}
                                    onClick={() => setColor(c)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="cancel-btn" onClick={onClose}>
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="save-btn"
                            disabled={!title.trim()}
                        >
                            Create Course
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateCourseModal;