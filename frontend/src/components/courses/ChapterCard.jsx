// src/components/courses/ChapterCard.jsx
import React, { useState, useEffect, useRef } from 'react';
import './ChapterCard.css';

const ChapterCard = ({ chapter, onClick, onDelete }) => {
    const [showActions, setShowActions] = useState(false);
    const [chapterIcon, setChapterIcon] = useState('📘');
    const iconSetRef = useRef(false); 

    useEffect(() => {
       
        const timer = setTimeout(() => {
            if (iconSetRef.current) return; // Already set
            
            if (chapter.icon) {
                setChapterIcon(chapter.icon);
            } else {
                const icons = ['📘', '📗', '📕', '📙', '📓', '📔', '📒', '📑', '🔖', '📝'];
                
                if (chapter._id) {
                    const index = chapter._id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % icons.length;
                    setChapterIcon(icons[index]);
                } else {
                    // Fallback to first icon
                    setChapterIcon(icons[0]);
                }
            }
            iconSetRef.current = true;
        }, 0);

        // Cleanup timeout on unmount
        return () => clearTimeout(timer);
    }, [chapter._id, chapter.icon]); // Only re-run if these change

    // Format date - NO STATE UPDATE, PURE FUNCTION
    const formatDate = (date) => {
        if (!date) return 'Recently';
        const now = new Date();
        const chapterDate = new Date(date);
        const diffDays = Math.floor((now - chapterDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return chapterDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div 
            className={`chapter-card ${chapter.notesCount === 0 ? 'empty' : ''}`}
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
            onClick={onClick}
        >
            {/* Chapter Header */}
            <div className="chapter-header">
                <div className="chapter-icon-wrapper">
                    <span className="chapter-icon">{chapterIcon}</span>
                </div>
                <div className="chapter-title-section">
                    <h3 className="chapter-title">{chapter.title}</h3>
                    {chapter.description && (
                        <p className="chapter-description">{chapter.description}</p>
                    )}
                </div>
                
                {/* Action Buttons */}
                {showActions && (
                    <div className="chapter-actions">
                        <button 
                            className="action-btn delete-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(chapter._id);
                            }}
                            title="Delete chapter"
                        >
                            🗑️
                        </button>
                    </div>
                )}
            </div>

            {/* Chapter Stats */}
            <div className="chapter-stats">
                <div className="stat-item">
                    <span className="stat-icon">📝</span>
                    <span className="stat-value">{chapter.notesCount || 0}</span>
                    <span className="stat-label">notes</span>
                </div>
                <div className="stat-item">
                    <span className="stat-icon">🕒</span>
                    <span className="stat-value">{formatDate(chapter.updatedAt || chapter.createdAt)}</span>
                </div>
            </div>

            {/* Progress Bar (if notes exist) */}
            {chapter.notesCount > 0 && (
                <div className="chapter-progress">
                    <div 
                        className="progress-bar"
                        style={{ width: `${Math.min(100, (chapter.notesCount / 10) * 100)}%` }}
                    ></div>
                </div>
            )}

            {/* Tags (if any) */}
            {chapter.tags && chapter.tags.length > 0 && (
                <div className="chapter-tags">
                    {chapter.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="tag">#{tag}</span>
                    ))}
                    {chapter.tags.length > 3 && (
                        <span className="tag-more">+{chapter.tags.length - 3}</span>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChapterCard;