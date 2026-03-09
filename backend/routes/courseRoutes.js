// backend/routes/courseRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Import controllers
const {
    getCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseNotes
} = require('../controllers/courseController');

const {
    createNote
} = require('../controllers/noteController');

// Log when routes are accessed (for debugging)
router.use((req, res, next) => {
    console.log(`📌 Course route accessed: ${req.method} ${req.url}`);
    next();
});

// Apply protect middleware to ALL routes
router.use(protect);

// Course routes
router.get('/', getCourses);
router.post('/', createCourse);
router.get('/:id', getCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);

// Course notes routes
router.get('/:courseId/notes', getCourseNotes);
router.post('/:courseId/notes', createNote);

module.exports = router;