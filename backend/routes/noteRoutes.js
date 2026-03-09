// backend/routes/noteRoutes.js - UPDATED
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getNotes,
    getNote,
    updateNote,
    deleteNote
} = require('../controllers/noteController');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getNotes);

router.route('/:id')
    .get(getNote)
    .put(updateNote)
    .delete(deleteNote);

module.exports = router;