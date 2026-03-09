// backend/models/Course.js - SIMPLIFIED
const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: '📘'
    },
    color: {
        type: String,
        default: '#667eea'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// NO MIDDLEWARE for now

module.exports = mongoose.model('Course', courseSchema);