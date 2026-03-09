// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import { getCourses, getNotes } from '../services/api';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    studyTime: 2.5,
    tasksCompleted: 8,
    streakDays: 5,
    notesCount: 0,
    coursesCount: 0
  });
  const [recentNotes, setRecentNotes] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [quote, setQuote] = useState({ text: '', author: '' });
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    loadDashboardData();
    setRandomQuote();
    setGreeting(getGreeting());
  }, []);

  const loadDashboardData = async () => {
    try {
      const [coursesRes, notesRes] = await Promise.all([
        getCourses(),
        getNotes()
      ]);
      
      const courses = coursesRes.data.data || [];
      const notes = notesRes.data.data || [];
      
      setStats(prev => ({
        ...prev,
        coursesCount: courses.length,
        notesCount: notes.length
      }));
      
      setRecentCourses(courses.slice(0, 3));
      setRecentNotes(notes.slice(0, 3));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setRandomQuote = () => {
    const quotes = [
      { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
      { text: "Your mind is a garden. Your thoughts are the seeds.", author: "Unknown" },
      { text: "Study while others are sleeping; work while others are loafing.", author: "Harriet Tubman" },
      { text: "Education is the passport to the future.", author: "Malcolm X" }
    ];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning ☀️';
    if (hour < 18) return 'Good Afternoon 🌤️';
    return 'Good Evening 🌙';
  };

  const quickActions = [
    { icon: '📚', label: 'All Courses', path: '/courses', gradient: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { icon: '📝', label: 'All Notes', path: '/notes', gradient: 'linear-gradient(135deg, #8b5cf6, #d946ef)' },
    { icon: '➕', label: 'New Course', path: '/courses/new', gradient: 'linear-gradient(135deg, #10b981, #34d399)' },
    { icon: '🤖', label: 'AI Chat', path: '/chat', gradient: 'linear-gradient(135deg, #ef4444, #f87171)' },
    { icon: '⏱️', label: 'Timer', path: '/timer', gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)' }
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Hero Section */}
      <div className="hero-card" style={{ 
        background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="hero-content">
          <div>
            <h1 className="hero-greeting">{greeting}</h1>
            <h2 className="hero-name">{user?.name?.split(' ')[0]}!</h2>
            {quote.text && (
              <p className="hero-quote">"{quote.text}"</p>
            )}
          </div>
          
          <div className="hero-stats">
            <div className="hero-stat-item">
              <span className="hero-stat-value">{stats.streakDays}</span>
              <span className="hero-stat-label">Day Streak</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-value">{stats.notesCount}</span>
              <span className="hero-stat-label">Notes</span>
            </div>
          </div>
        </div>
        
        <div className="hero-date">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => navigate('/courses')}>
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
            📚
          </div>
          <div className="stat-content">
            <span className="stat-label">Courses</span>
            <span className="stat-value">{stats.coursesCount}</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/notes')}>
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #d946ef)' }}>
            📝
          </div>
          <div className="stat-content">
            <span className="stat-label">Notes</span>
            <span className="stat-value">{stats.notesCount}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)' }}>
            🔥
          </div>
          <div className="stat-content">
            <span className="stat-label">Streak</span>
            <span className="stat-value">{stats.streakDays}d</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #34d399)' }}>
            ⏱️
          </div>
          <div className="stat-content">
            <span className="stat-label">Today</span>
            <span className="stat-value">{stats.studyTime}h</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2 className="section-title">Quick Actions</h2>
        <div className="actions-grid">
          {quickActions.map((action, index) => (
            <button
              key={index}
              className="action-btn"
              onClick={() => navigate(action.path)}
            >
              <div className="action-icon" style={{ background: action.gradient }}>
                {action.icon}
              </div>
              <span className="action-label">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Courses */}
      {recentCourses.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h2 className="section-title">Recent Courses</h2>
            <button className="view-all" onClick={() => navigate('/courses')}>
              View All →
            </button>
          </div>
          <div className="courses-grid">
            {recentCourses.map(course => (
              <div 
                key={course._id} 
                className="course-card"
                onClick={() => navigate(`/courses/${course._id}`)}
                style={{ borderLeft: `4px solid ${course.color || colors.primary}` }}
              >
                <div className="course-header">
                  <span className="course-icon">{course.icon || '📚'}</span>
                  <h3>{course.title}</h3>
                </div>
                <p className="course-description">
                  {course.description?.substring(0, 60) || 'No description'}...
                </p>
                <span className="course-meta">
                  📝 {course.notesCount || 0} notes
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Notes */}
      {recentNotes.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h2 className="section-title">Recent Notes</h2>
            <button className="view-all" onClick={() => navigate('/notes')}>
              View All →
            </button>
          </div>
          <div className="notes-grid">
            {recentNotes.map(note => (
              <div 
                key={note._id} 
                className="note-card"
                onClick={() => navigate(`/notes/${note._id}`)}
                style={{ backgroundColor: note.color || '#ffffff' }}
              >
                <h3 className="note-title">{note.title}</h3>
                <p className="note-preview">
                  {note.content.replace(/<[^>]*>/g, '').substring(0, 80)}...
                </p>
                <div className="note-footer">
                  <span className="note-course">
                    {note.courseId?.title || 'General'}
                  </span>
                  <span className="note-date">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {stats.coursesCount === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>Start Your Learning Journey</h3>
          <p>Create your first course to get started</p>
          <button 
            className="create-btn"
            onClick={() => navigate('/courses/new')}
          >
            Create Course
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;