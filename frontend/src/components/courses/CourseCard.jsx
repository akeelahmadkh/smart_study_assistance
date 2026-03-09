// src/components/courses/CourseCard.jsx
import React from 'react';
import './CourseCard.css';

const CourseCard = ({ course, onClick }) => {
    // Professional gradient colors for courses
    const gradients = [
        'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', // Deep Blue
        'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', // Green
        'linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)', // Pink to Orange
        'linear-gradient(135deg, #4568DC 0%, #B06AB3 100%)', // Blue to Purple
        'linear-gradient(135deg, #f12711 0%, #f5af19 100%)', // Red to Yellow
        'linear-gradient(135deg, #5f2c82 0%, #49a09d 100%)', // Purple to Teal
        'linear-gradient(135deg, #c31432 0%, #240b36 100%)', // Red to Dark Blue
        'linear-gradient(135deg, #00b09b 0%, #96c93d 100%)', // Teal to Green
        'linear-gradient(135deg, #ff0084 0%, #33001b 100%)', // Pink to Dark
        'linear-gradient(135deg, #6441A5 0%, #2a0845 100%)', // Purple to Dark Purple
    ];
    
    // Fixed background images for course headers (Google Classroom style)
    const bgPatterns = [
        'radial-gradient(circle at 10% 20%, rgba(255,255,255,0.1) 0%, transparent 20%)',
        'linear-gradient(45deg, rgba(255,255,255,0.05) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.05) 75%, transparent 75%, transparent)',
        'repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 6px)',
    ];
    
    const gradientIndex = course._id 
        ? (course._id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length) 
        : 0;
    
    const patternIndex = course._id 
        ? (course._id.length % bgPatterns.length) 
        : 0;

    // Format course code from title
    const getCourseCode = () => {
        if (course.code) return course.code;
        // Generate code from title (e.g., "Advanced Database System" -> "ADBMS")
        const words = course.title.split(' ');
        if (words.length === 1) return course.title.substring(0, 6).toUpperCase();
        return words.map(w => w[0]).join('').toUpperCase().substring(0, 6);
    };

    return (
        <div className="course-card" onClick={() => onClick(course)}>
            <div 
                className="course-header" 
                style={{ 
                    background: gradients[gradientIndex],
                    backgroundImage: `${gradients[gradientIndex]}, ${bgPatterns[patternIndex]}`
                }}
            >
                <div className="course-header-content">
                    <div className="course-code">{course.code || getCourseCode()}</div>
                    <h3 className="course-title">{course.title}</h3>
                    <div className="course-teacher">
                        <span className="teacher-icon">👤</span>
                        <span className="teacher-name">{course.teacher || 'Instructor'}</span>
                    </div>
                </div>
                <div className="course-actions">
                    <button className="course-menu-btn">⋯</button>
                </div>
            </div>
            
            <div className="course-body">
                {/* Assignments/Notices Section */}
                <div className="course-assignments">
                    {course.assignments?.map((assignment, idx) => (
                        <div key={idx} className="assignment-item">
                            <div className="assignment-icon">📌</div>
                            <div className="assignment-details">
                                <span className="assignment-title">{assignment.title}</span>
                                <span className="assignment-date">{assignment.dueDate}</span>
                            </div>
                        </div>
                    ))}
                    
                    {/* Default assignments if none provided */}
                    {(!course.assignments || course.assignments.length === 0) && (
                        <>
                            <div className="assignment-item">
                                <div className="assignment-icon">📝</div>
                                <div className="assignment-details">
                                    <span className="assignment-title">No upcoming assignments</span>
                                    <span className="assignment-date">—</span>
                                </div>
                            </div>
                            <div className="assignment-item">
                                <div className="assignment-icon">📢</div>
                                <div className="assignment-details">
                                    <span className="assignment-title">Welcome to {course.title}</span>
                                    <span className="assignment-date">New</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Course Footer */}
                <div className="course-footer">
                    <div className="footer-left">
                        <span className="material-count">📁 {course.materials || 0} materials</span>
                        <span className="student-count">👥 {course.students || 0} students</span>
                    </div>
                    <div className="footer-right">
                        <span className="updated-date">
                            Updated {new Date(course.updatedAt || course.createdAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric' 
                            })}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseCard;