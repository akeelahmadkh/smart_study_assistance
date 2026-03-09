// src/components/Timer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createSession, getStats } from '../services/api';
import './Timer.css';

const Timer = () => {
    // Timer state
    const [mode, setMode] = useState('focus');
    const [isActive, setIsActive] = useState(false);
    const [minutes, setMinutes] = useState(25);
    const [seconds, setSeconds] = useState(0);
    const [sessions, setSessions] = useState(0);
    const [totalTime, setTotalTime] = useState(0);
    const [streak, setStreak] = useState(7);
    const [weeklyProgress, setWeeklyProgress] = useState(68);
    const [loading, setLoading] = useState(false);
    const [showDetails, setShowDetails] = useState(true); // Default show
    
    const audioRef = useRef(null);
    const intervalRef = useRef(null);

    // Timer presets
    const timerPresets = {
        focus: 25 * 60,
        shortBreak: 5 * 60,
        longBreak: 15 * 60
    };

    // Load stats on mount
    useEffect(() => {
        loadStats();
        audioRef.current = new Audio('/notification.mp3');
        
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Timer logic
    useEffect(() => {
        if (isActive) {
            intervalRef.current = setInterval(() => {
                if (seconds === 0) {
                    if (minutes === 0) {
                        handleTimerComplete();
                    } else {
                        setMinutes(minutes - 1);
                        setSeconds(59);
                    }
                } else {
                    setSeconds(seconds - 1);
                }
            }, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isActive, minutes, seconds]);

    const loadStats = async () => {
        try {
            const response = await getStats();
            if (response.data) {
                setStreak(response.data.streak || 7);
                setWeeklyProgress(response.data.weeklyProgress || 68);
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    };

    const handleTimerComplete = async () => {
        setIsActive(false);
        clearInterval(intervalRef.current);

        if (audioRef.current) {
            audioRef.current.play().catch(() => {});
        }

        if (Notification.permission === 'granted') {
            new Notification('✨ Timer Complete!', {
                body: mode === 'focus' 
                    ? 'Amazing focus session! Time for a well-deserved break.' 
                    : 'Break is over. Ready for another productive session?',
            });
        }

        try {
            setLoading(true);
            const duration = timerPresets[mode];
            await createSession({
                type: mode,
                duration: duration,
                completedAt: new Date().toISOString()
            });
            
            setSessions(prev => prev + 1);
            setTotalTime(prev => prev + Math.floor(duration / 60));
            await loadStats();
        } catch (error) {
            console.error('Failed to save session:', error);
        } finally {
            setLoading(false);
        }

        if (mode === 'focus') {
            const completedSessions = sessions + 1;
            if (completedSessions % 4 === 0) {
                setMode('longBreak');
                setMinutes(15);
            } else {
                setMode('shortBreak');
                setMinutes(5);
            }
        } else {
            setMode('focus');
            setMinutes(25);
        }
        setSeconds(0);
    };

    const handleStart = () => setIsActive(true);
    const handlePause = () => setIsActive(false);
    
    const handleReset = () => {
        setIsActive(false);
        setMinutes(Math.floor(timerPresets[mode] / 60));
        setSeconds(0);
    };

    const handleModeChange = (newMode) => {
        setIsActive(false);
        setMode(newMode);
        setMinutes(Math.floor(timerPresets[newMode] / 60));
        setSeconds(0);
    };

    const formatTime = (mins, secs) => {
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgressPercentage = () => {
        const totalSeconds = timerPresets[mode];
        const currentSeconds = minutes * 60 + seconds;
        return ((totalSeconds - currentSeconds) / totalSeconds) * 100;
    };

    const getMotivationalMessage = () => {
        if (mode === 'focus') {
            if (minutes === 0 && seconds === 0) return "🎉 Outstanding! You've completed a focus session!";
            if (minutes < 5) return "🔥 Almost there! Push through the final stretch!";
            if (minutes < 10) return "💪 You're in the zone! Keep this momentum!";
            return "🌟 Great start! Stay focused and present.";
        } else {
            if (minutes === 0 && seconds === 0) return "✨ Break's over. Time to shine!";
            return "☕ Take a moment to recharge. You've earned it!";
        }
    };

    return (
        <div className="timer-ultimate">
            {/* Animated Background */}
            <div className="timer-bg">
                <div className="gradient-sphere"></div>
                <div className="gradient-sphere-2"></div>
            </div>

            {/* Floating Particles */}
            <div className="floating-particles">
                {[...Array(30)].map((_, i) => (
                    <div
                        key={i}
                        className="particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 10}s`,
                            animationDuration: `${10 + Math.random() * 20}s`,
                            width: `${Math.random() * 8 + 2}px`,
                            height: `${Math.random() * 8 + 2}px`,
                            background: `rgba(255, 255, 255, ${0.1 + Math.random() * 0.2})`,
                        }}
                    />
                ))}
            </div>

            {/* Main Content */}
            <div className="timer-content">
                {/* Header */}
                <motion.div 
                    className="timer-header"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="header-brand">
                        <motion.div 
                            className="brand-icon"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                            ⏱️
                        </motion.div>
                        <div className="brand-text">
                            <h1>FocusFlow</h1>
                            <p>Master Your Time</p>
                        </div>
                    </div>
                    
                    <motion.button
                        className="stats-toggle"
                        onClick={() => setShowDetails(!showDetails)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <span className="toggle-icon">{showDetails ? '📊' : '📈'}</span>
                        <span>{showDetails ? 'Hide Stats' : 'Show Stats'}</span>
                    </motion.button>
                </motion.div>

                {/* Stats Cards */}
                <AnimatePresence>
                    {showDetails && (
                        <motion.div 
                            className="stats-grid"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            {[
                                { icon: '🔥', value: streak, label: 'Day Streak', color: '#f97316' },
                                { icon: '📊', value: `${weeklyProgress}%`, label: 'Weekly Goal', color: '#8b5cf6' },
                                { icon: '⏱️', value: totalTime, label: 'Total Hours', color: '#06b6d4' },
                                { icon: '🎯', value: sessions, label: 'Sessions', color: '#10b981' }
                            ].map((stat, index) => (
                                <motion.div
                                    key={index}
                                    className="stat-card"
                                    style={{ '--stat-color': stat.color }}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -5, scale: 1.02 }}
                                >
                                    <div className="stat-icon">{stat.icon}</div>
                                    <div className="stat-content">
                                        <span className="stat-value">{stat.value}</span>
                                        <span className="stat-label">{stat.label}</span>
                                    </div>
                                    <div className="stat-glow"></div>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Mode Selector */}
                <motion.div 
                    className="mode-grid"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    {[
                        { key: 'focus', icon: '🎯', label: 'Focus', time: '25:00', color: '#667eea' },
                        { key: 'shortBreak', icon: '☕', label: 'Short Break', time: '05:00', color: '#48bb78' },
                        { key: 'longBreak', icon: '🌴', label: 'Long Break', time: '15:00', color: '#fbbf24' }
                    ].map((item, index) => (
                        <motion.button
                            key={item.key}
                            className={`mode-card ${mode === item.key ? 'active' : ''}`}
                            onClick={() => handleModeChange(item.key)}
                            whileHover={{ y: -5, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            style={{ '--mode-color': item.color }}
                        >
                            <div className="mode-icon">{item.icon}</div>
                            <div className="mode-info">
                                <span className="mode-label">{item.label}</span>
                                <span className="mode-time">{item.time}</span>
                            </div>
                            {mode === item.key && (
                                <motion.div 
                                    className="mode-active"
                                    layoutId="activeMode"
                                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                />
                            )}
                        </motion.button>
                    ))}
                </motion.div>

                {/* Timer Display */}
                <motion.div 
                    className="timer-circle"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                >
                    <div className="circle-glow"></div>
                    <svg className="circle-svg" width="340" height="340" viewBox="0 0 340 340">
                        <defs>
                            <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#667eea" />
                                <stop offset="50%" stopColor="#764ba2" />
                                <stop offset="100%" stopColor="#9f7aea" />
                            </linearGradient>
                            <filter id="circleGlow">
                                <feGaussianBlur stdDeviation="8" result="blur" />
                                <feMerge>
                                    <feMergeNode in="blur" />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                        </defs>
                        
                        {/* Background Circle */}
                        <circle
                            cx="170"
                            cy="170"
                            r="150"
                            fill="none"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="12"
                        />
                        
                        {/* Progress Circle */}
                        <motion.circle
                            cx="170"
                            cy="170"
                            r="150"
                            fill="none"
                            stroke="url(#circleGradient)"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 150}`}
                            strokeDashoffset={`${2 * Math.PI * 150 * (1 - getProgressPercentage() / 100)}`}
                            animate={{ 
                                strokeDashoffset: 2 * Math.PI * 150 * (1 - getProgressPercentage() / 100) 
                            }}
                            transition={{ duration: 0.5 }}
                            style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                            filter="url(#circleGlow)"
                        />
                    </svg>

                    {/* Time Display */}
                    <motion.div 
                        className="time-display"
                        key={formatTime(minutes, seconds)}
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                    >
                        <span className="time-digits">{formatTime(minutes, seconds)}</span>
                        <span className="time-label">minutes</span>
                    </motion.div>
                </motion.div>

                {/* Control Panel */}
                <motion.div 
                    className="control-panel"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="control-buttons">
                        {!isActive ? (
                            <motion.button
                                className="control-btn primary"
                                onClick={handleStart}
                                disabled={loading}
                                whileHover={{ scale: 1.05, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="btn-icon">▶️</span>
                                <span className="btn-text">Start Focus</span>
                            </motion.button>
                        ) : (
                            <motion.button
                                className="control-btn warning"
                                onClick={handlePause}
                                whileHover={{ scale: 1.05, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="btn-icon">⏸️</span>
                                <span className="btn-text">Pause</span>
                            </motion.button>
                        )}
                        
                        <motion.button
                            className="control-btn secondary"
                            onClick={handleReset}
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <span className="btn-icon">🔄</span>
                            <span className="btn-text">Reset</span>
                        </motion.button>
                    </div>

                    {/* Quick Presets */}
                    <div className="quick-presets">
                        {[5, 10, 15, 20, 25, 30].map(time => (
                            <motion.button
                                key={time}
                                className="preset-chip"
                                onClick={() => {
                                    setMode('focus');
                                    setMinutes(time);
                                    setSeconds(0);
                                    setIsActive(false);
                                }}
                                whileHover={{ scale: 1.1, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {time}m
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                {/* Motivational Message */}
                <motion.div 
                    className="message-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    key={getMotivationalMessage()}
                >
                    <div className="message-icon">💭</div>
                    <motion.p
                        className="message-text"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                    >
                        {getMotivationalMessage()}
                    </motion.p>
                </motion.div>

                {/* Session Info */}
                <motion.div 
                    className="session-footer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <div className="footer-item">
                        <span className="footer-label">Today's Sessions</span>
                        <span className="footer-value">{sessions}</span>
                    </div>
                    <div className="footer-divider"></div>
                    <div className="footer-item">
                        <span className="footer-label">Focus Time</span>
                        <span className="footer-value">{totalTime}m</span>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Timer;