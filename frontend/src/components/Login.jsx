// src/components/Login.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth'; 

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [localError, setLocalError] = useState('');
    
    const { login, register, error, loading, clearError, user } = useAuth();

    // Redirect if already logged in
    useEffect(() => {
        if (user) {
            console.log('✅ User already logged in, redirecting...');
        }
    }, [user]);

    // Clear errors when switching modes
    useEffect(() => {
        const timer = setTimeout(() => {
            clearError();
            setLocalError('');
        }, 0);
        return () => clearTimeout(timer);
    }, [isLogin, clearError]);

    const validateForm = () => {
        if (!email || !password) {
            setLocalError('Email and password are required');
            return false;
        }
        if (!isLogin && !name) {
            setLocalError('Name is required for registration');
            return false;
        }
        if (password.length < 6) {
            setLocalError('Password must be at least 6 characters');
            return false;
        }
        if (!email.includes('@') || !email.includes('.')) {
            setLocalError('Please enter a valid email address');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');
        clearError();
        
        if (!validateForm()) return;

        console.log('📝 Attempting:', isLogin ? 'Login' : 'Registration');
        
        let result;
        try {
            if (isLogin) {
                result = await login(email, password);
            } else {
                result = await register(name, email, password);
            }

            console.log('📦 Auth result:', result);

            if (!result.success) {
                // Show the actual error message from backend
                const errorMsg = result.error || 'Authentication failed';
                console.error('❌ Auth failed:', errorMsg);
                setLocalError(errorMsg);
            }
            // If success, App.js will automatically redirect because user state updates
        } catch (err) {
            console.error('❌ Unexpected error:', err);
            setLocalError('An unexpected error occurred');
        }
    };

    const handleDemoLogin = async () => {
        setLocalError('');
        clearError();
        
        // Use unique demo email
        const demoEmail = `demo${Date.now()}@example.com`;
        const demoPassword = 'demo123';
        
        setEmail(demoEmail);
        setPassword(demoPassword);
        setName('Demo User');
        setIsLogin(false); // Switch to register mode
        
        setTimeout(async () => {
            console.log('🚀 Creating demo account with:', demoEmail);
            const result = await register('Demo User', demoEmail, demoPassword);
            
            if (!result?.success) {
                setLocalError(result?.error || 'Demo account creation failed');
                // Switch back to login mode if demo fails
                setIsLogin(true);
            }
        }, 100);
    };

    const displayError = error || localError;

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="logo-glow">📚</div>
                    <h2 className="gradient-text">
                        {isLogin ? 'Welcome Back!' : 'Join Smart Study Assistant'}
                    </h2>
                    <p className="subtitle">
                        {isLogin 
                            ? 'Continue your learning journey' 
                            : 'Start your study journey today'}
                    </p>
                </div>

                {displayError && (
                    <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {displayError}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <div className="input-wrapper">
                                <span className="input-icon">👤</span>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={loading}
                                    className="input-field"
                                    required={!isLogin}
                                />
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email</label>
                        <div className="input-wrapper">
                            <span className="input-icon">📧</span>
                            <input
                                type="email"
                                placeholder="john@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-wrapper">
                            <span className="input-icon">🔒</span>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                                className="input-field"
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                            >
                                {showPassword ? '👁️' : '👁️‍🗨️'}
                            </button>
                        </div>
                        {!isLogin && (
                            <small className="hint">Minimum 6 characters</small>
                        )}
                    </div>

                    <button 
                        type="submit" 
                        className="submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="loading-spinner"></span>
                        ) : (
                            isLogin ? 'Login' : 'Create Account'
                        )}
                    </button>

                    {isLogin && (
                        <button 
                            type="button"
                            className="demo-btn"
                            onClick={handleDemoLogin}
                            disabled={loading}
                        >
                            🚀 Try Demo Account
                        </button>
                    )}
                </form>

                <div className="login-footer">
                    <button 
                        className="switch-btn"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setLocalError('');
                            setShowPassword(false);
                        }}
                        disabled={loading}
                    >
                        {isLogin 
                            ? "❓ Don't have an account? Sign up" 
                            : '✅ Already have an account? Login'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;