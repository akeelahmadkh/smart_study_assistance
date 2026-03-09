// backend/controllers/courseController.js
const Course = require('../models/Course');
const Note = require('../models/Note');

// @desc    Get all courses for logged in user
// @route   GET /api/courses
// @access  Private
const getCourses = async (req, res) => {
    console.log('\n📚 ===== GET COURSES =====');
    console.log('User ID:', req.user?.id);
    
    try {
        const courses = await Course.find({ userId: req.user.id })
            .sort({ createdAt: -1 });
        
        // Get note count for each course
        const coursesWithStats = await Promise.all(
            courses.map(async (course) => {
                const notesCount = await Note.countDocuments({ 
                    courseId: course._id,
                    userId: req.user.id 
                });
                return {
                    ...course.toObject(),
                    notesCount
                };
            })
        );
        
        console.log(`Found ${courses.length} courses`);
        res.json({
            success: true,
            data: coursesWithStats
        });
    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
const getCourse = async (req, res) => {
    console.log('\n📚 ===== GET SINGLE COURSE =====');
    console.log('User ID:', req.user?.id);
    console.log('Course ID:', req.params.id);
    
    try {
        const course = await Course.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!course) {
            console.log('❌ Course not found');
            return res.status(404).json({ 
                success: false,
                message: 'Course not found' 
            });
        }

        console.log('✅ Course found:', course.title);
        res.json({
            success: true,
            data: course
        });
    } catch (error) {
        console.error('Get course error:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private
const createCourse = async (req, res) => {
    console.log('\n📝 ===== CREATE COURSE =====');
    console.log('Time:', new Date().toISOString());
    console.log('User ID:', req.user?.id);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    try {
        const { title, description, icon, color } = req.body;

        console.log('Extracted values:', { 
            title: title || 'MISSING', 
            description: description || '(empty)', 
            icon: icon || '(default)', 
            color: color || '(default)' 
        });

        if (!title) {
            console.log('❌ No title provided - sending 400 response');
            return res.status(400).json({ 
                success: false,
                message: 'Course title is required' 
            });
        }

        console.log('Creating course with data:', {
            userId: req.user.id,
            title,
            description: description || '',
            icon: icon || '📘',
            color: color || '#667eea'
        });

        const course = await Course.create({
            userId: req.user.id,
            title,
            description: description || '',
            icon: icon || '📘',
            color: color || '#667eea'
        });

        console.log('✅ Course created successfully!');
        console.log('  - ID:', course._id);
        console.log('  - Title:', course.title);
        console.log('  - Created at:', course.createdAt);
        console.log('✅ CREATE COURSE SUCCESS\n');

        res.status(201).json({
            success: true,
            data: course
        });
    } catch (error) {
        console.error('\n❌ CREATE COURSE ERROR:');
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

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private
const updateCourse = async (req, res) => {
    console.log('\n📝 ===== UPDATE COURSE =====');
    console.log('User ID:', req.user?.id);
    console.log('Course ID:', req.params.id);
    console.log('Update data:', req.body);
    
    try {
        const { title, description, icon, color } = req.body;
        
        const course = await Course.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { 
                title, 
                description, 
                icon, 
                color, 
                updatedAt: Date.now() 
            },
            { new: true, runValidators: true }
        );

        if (!course) {
            console.log('❌ Course not found');
            return res.status(404).json({ 
                success: false,
                message: 'Course not found' 
            });
        }

        console.log('✅ Course updated successfully');
        res.json({
            success: true,
            data: course
        });
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Delete a course and all its notes
// @route   DELETE /api/courses/:id
// @access  Private
const deleteCourse = async (req, res) => {
    console.log('\n🗑️ ===== DELETE COURSE =====');
    console.log('User ID:', req.user?.id);
    console.log('Course ID:', req.params.id);
    
    try {
        const course = await Course.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!course) {
            console.log('❌ Course not found');
            return res.status(404).json({ 
                success: false,
                message: 'Course not found' 
            });
        }

        // Delete all notes associated with this course
        await Note.deleteMany({ 
            courseId: req.params.id,
            userId: req.user.id 
        });

        console.log('✅ Course and its notes deleted successfully');
        res.json({
            success: true,
            message: 'Course and all its notes deleted successfully'
        });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

// @desc    Get all notes for a specific course
// @route   GET /api/courses/:courseId/notes
// @access  Private
const getCourseNotes = async (req, res) => {
    console.log('\n📝 ===== GET COURSE NOTES =====');
    console.log('User ID:', req.user?.id);
    console.log('Course ID:', req.params.courseId);
    
    try {
        // First verify the course belongs to the user
        const course = await Course.findOne({
            _id: req.params.courseId,
            userId: req.user.id
        });

        if (!course) {
            console.log('❌ Course not found');
            return res.status(404).json({ 
                success: false,
                message: 'Course not found' 
            });
        }

        console.log('✅ Course verified, fetching notes...');
        const notes = await Note.find({ 
            courseId: req.params.courseId,
            userId: req.user.id 
        }).sort({ createdAt: -1 });

        console.log(`Found ${notes.length} notes`);
        res.json({
            success: true,
            data: notes
        });
    } catch (error) {
        console.error('Get course notes error:', error);
        res.status(500).json({ 
            success: false,
            message: error.message 
        });
    }
};

module.exports = {
    getCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseNotes
};        