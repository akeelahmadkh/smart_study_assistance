// backend/controllers/noteController.js - UPDATED WITH CONSOLE LOGS
const Note = require('../models/Note');
const Course = require('../models/Course');

// @desc    Get all notes for logged in user (optionally filtered by course)
// @route   GET /api/notes?courseId=xxx
// @access  Private
const getNotes = async (req, res) => {
    console.log('\n📋 ===== GET NOTES =====');
    console.log('Time:', new Date().toISOString());
    console.log('User ID:', req.user?.id);
    console.log('Query:', req.query);
    
    try {
        const { courseId } = req.query;
        const filter = { userId: req.user.id };
        
        if (courseId) {
            filter.courseId = courseId;
            console.log('Filtering by courseId:', courseId);
        }

        console.log('Finding notes with filter:', filter);
        const notes = await Note.find(filter)
            .populate('courseId', 'title icon color')
            .sort({ createdAt: -1 });
        
        console.log(`Found ${notes.length} notes`);
        console.log('✅ GET NOTES SUCCESS\n');
        
        res.json({
            success: true,
            data: notes,
            count: notes.length
        });
    } catch (error) {
        console.error('❌ GET NOTES ERROR:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
const getNote = async (req, res) => {
    console.log('\n📋 ===== GET NOTE =====');
    console.log('Time:', new Date().toISOString());
    console.log('User ID:', req.user?.id);
    console.log('Note ID:', req.params.id);
    
    try {
        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).populate('courseId', 'title icon color');

        if (!note) {
            console.log('❌ Note not found');
            return res.status(404).json({ 
                success: false,
                message: 'Note not found' 
            });
        }

        console.log('✅ Note found:', note._id);
        console.log('Note title:', note.title);
        console.log('✅ GET NOTE SUCCESS\n');
        
        res.json({
            success: true,
            data: note
        });
    } catch (error) {
        console.error('❌ GET NOTE ERROR:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Create a new note in a course
// @route   POST /api/courses/:courseId/notes
// @access  Private
const createNote = async (req, res) => {
    console.log('\n📝 ===== CREATE NOTE =====');
    console.log('Time:', new Date().toISOString());
    console.log('User ID:', req.user?.id);
    console.log('Request Params:', req.params);
    console.log('Request Body:', req.body);
    
    try {
        const { courseId } = req.params;
        const { title, content, color, tags } = req.body;

        console.log('📌 Extracted values:');
        console.log('  - courseId:', courseId);
        console.log('  - title:', title);
        console.log('  - content length:', content?.length || 0);
        console.log('  - color:', color);
        console.log('  - tags:', tags);

        // Validate courseId
        if (!courseId) {
            console.log('❌ No courseId provided in params');
            return res.status(400).json({ 
                success: false,
                message: 'Course ID is required in URL' 
            });
        }

        // Validate required fields
        if (!title || !title.trim()) {
            console.log('❌ Missing title');
            return res.status(400).json({ 
                success: false,
                message: 'Title is required' 
            });
        }

        if (!content || !content.trim()) {
            console.log('❌ Missing content');
            return res.status(400).json({ 
                success: false,
                message: 'Content is required' 
            });
        }

        // Verify course exists and belongs to user
        console.log('🔍 Looking for course with ID:', courseId);
        console.log('  - User ID for verification:', req.user.id);
        
        const course = await Course.findOne({
            _id: courseId,
            userId: req.user.id
        });

        console.log('Course found:', course ? '✅ Yes' : '❌ No');
        
        if (course) {
            console.log('  - Course title:', course.title);
            console.log('  - Course icon:', course.icon);
        }

        if (!course) {
            return res.status(404).json({ 
                success: false,
                message: 'Course not found or does not belong to you' 
            });
        }

        // Create the note
        console.log('📝 Creating note in database...');
        console.log('  - userId:', req.user.id);
        console.log('  - courseId:', courseId);
        console.log('  - title:', title);
        console.log('  - color:', color || '#ffffff');
        console.log('  - tags:', tags || []);

        const noteData = {
            userId: req.user.id,
            courseId,
            title: title.trim(),
            content: content.trim(),
            color: color || '#ffffff',
            tags: tags || []
        };

        console.log('Note data to save:', JSON.stringify(noteData, null, 2));

        const note = await Note.create(noteData);

        console.log('✅ Note created successfully!');
        console.log('  - Note ID:', note._id);
        console.log('  - Created at:', note.createdAt);
        console.log('✅ CREATE NOTE SUCCESS\n');

        res.status(201).json({
            success: true,
            data: note,
            message: 'Note created successfully'
        });

    } catch (error) {
        console.error('\n❌ CREATE NOTE ERROR:');
        console.error('  - Error name:', error.name);
        console.error('  - Error message:', error.message);
        console.error('  - Error stack:', error.stack);
        
        // Check for validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ 
                success: false,
                message: 'Validation error',
                errors: messages
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
    console.log('\n📝 ===== UPDATE NOTE =====');
    console.log('Time:', new Date().toISOString());
    console.log('User ID:', req.user?.id);
    console.log('Note ID:', req.params.id);
    console.log('Update data:', req.body);
    
    try {
        const { title, content, color, tags } = req.body;
        
        const updateData = {};
        if (title) updateData.title = title.trim();
        if (content) updateData.content = content.trim();
        if (color) updateData.color = color;
        if (tags) updateData.tags = tags;
        updateData.updatedAt = Date.now();

        console.log('Update data:', updateData);

        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            updateData,
            { new: true, runValidators: true }
        );

        if (!note) {
            console.log('❌ Note not found or unauthorized');
            return res.status(404).json({ 
                success: false,
                message: 'Note not found' 
            });
        }

        console.log('✅ Note updated successfully');
        console.log('Updated note:', note._id);
        console.log('✅ UPDATE NOTE SUCCESS\n');

        res.json({
            success: true,
            data: note
        });
    } catch (error) {
        console.error('❌ UPDATE NOTE ERROR:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
    console.log('\n🗑️ ===== DELETE NOTE =====');
    console.log('Time:', new Date().toISOString());
    console.log('User ID:', req.user?.id);
    console.log('Note ID:', req.params.id);
    
    try {
        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!note) {
            console.log('❌ Note not found or unauthorized');
            return res.status(404).json({ 
                success: false,
                message: 'Note not found' 
            });
        }

        console.log('✅ Note deleted successfully');
        console.log('Deleted note:', note._id);
        console.log('✅ DELETE NOTE SUCCESS\n');

        res.json({
            success: true,
            message: 'Note deleted successfully'
        });
    } catch (error) {
        console.error('❌ DELETE NOTE ERROR:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

module.exports = {
    getNotes,
    getNote,
    createNote,
    updateNote,
    deleteNote
};