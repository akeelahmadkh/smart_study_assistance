// src/components/courses/NoteCard.jsx
import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

const NoteCard = ({ note, onEdit, onDelete }) => {
    const [showActions, setShowActions] = useState(false);

    // Strip HTML tags for preview
    const plainText = note.content.replace(/<[^>]*>/g, '').substring(0, 150);
    
    // Format date
    const timeAgo = formatDistanceToNow(new Date(note.createdAt), { addSuffix: true });

    return (
        <div 
            className="note-card"
            style={{ backgroundColor: note.color || '#ffffff' }}
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
            onClick={onEdit}
        >
            {/* Card Header */}
            <div className="note-card-header">
                <h3 className="note-card-title">{note.title}</h3>
                {showActions && (
                    <div className="note-card-actions">
                        <button 
                            className="icon-btn edit-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit();
                            }}
                            title="Edit note"
                        >
                            ✏️
                        </button>
                        <button 
                            className="icon-btn delete-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                            title="Delete note"
                        >
                            🗑️
                        </button>
                    </div>
                )}
            </div>

            {/* Note Preview */}
            <div className="note-card-preview">
                <p>{plainText}{plainText.length >= 150 ? '...' : ''}</p>
            </div>

            {/* Card Footer */}
            <div className="note-card-footer">
                <span className="note-date" title={new Date(note.createdAt).toLocaleString()}>
                    📅 {timeAgo}
                </span>
                {note.tags && note.tags.length > 0 && (
                    <div className="note-tags">
                        {note.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="note-tag">#{tag}</span>
                        ))}
                        {note.tags.length > 2 && <span className="note-tag-more">+{note.tags.length - 2}</span>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NoteCard;