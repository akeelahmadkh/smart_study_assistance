const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/database');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORT ROUTES
const authRoutes = require('./routes/authRoutes');
const geminiRoutes = require('./routes/geminiRoutes');
const courseRoutes = require('./routes/courseRoutes');      // NEW: Course routes
const noteRoutes = require('./routes/noteRoutes');          // NEW: Note routes

// USE ROUTES - ORDER MATTERS! Put all routes here
app.use('/api/auth', authRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/courses', courseRoutes);                      // NEW: Course endpoints
app.use('/api/notes', noteRoutes);                          // NEW: Note endpoints

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'API is running...' });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK',
        time: new Date().toISOString(),
        message: 'Smart Study Assistant API'
    });
});

// 404 handler (this should be LAST)
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.stack);
    res.status(500).json({ 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`\n🚀 Server running on http://localhost:${PORT}`);
            console.log(`📝 Test: http://localhost:${PORT}/api/health`);
            console.log(`🤖 Gemini: http://localhost:${PORT}/api/gemini/chat`);
            console.log(`📚 Courses: http://localhost:${PORT}/api/courses`);
            console.log(`📝 Notes: http://localhost:${PORT}/api/notes`);
            console.log(`\n✅ All routes registered successfully!\n`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();