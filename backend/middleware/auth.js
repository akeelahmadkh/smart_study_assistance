// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    console.log('🔐 Auth middleware triggered');
    
    try {
        let token;
        
        // Check Authorization header
        const authHeader = req.headers.authorization;
        console.log('Auth header:', authHeader ? 'Present' : 'Missing');
        
        if (authHeader && authHeader.startsWith('Bearer')) {
            token = authHeader.split(' ')[1];
            console.log('Token extracted:', token ? 'Yes' : 'No');
        }

        if (!token) {
            console.log('❌ No token provided');
            return res.status(401).json({ 
                success: false, 
                message: 'Not authorized - No token provided' 
            });
        }

        // Verify token
        console.log('Verifying token...');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('✅ Token verified. User ID:', decoded.id);

        // Get user
        const user = await User.findById(decoded.id).select('-password');
        console.log('User found:', user ? 'Yes' : 'No');

        if (!user) {
            console.log('❌ User not found');
            return res.status(401).json({ 
                success: false, 
                message: 'Not authorized - User not found' 
            });
        }

        // Attach user to request
        req.user = user;
        console.log('✅ User attached to request. Moving to next middleware...');
        
        // THIS MUST BE CALLED
        next();

    } catch (error) {
        console.error('❌ Auth middleware error:', error.message);
        console.error('Error name:', error.name);
        console.error('Error stack:', error.stack);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false, 
                message: 'Not authorized - Invalid token' 
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false, 
                message: 'Not authorized - Token expired' 
            });
        }

        return res.status(500).json({ 
            success: false, 
            message: 'Server error in authentication' 
        });
    }
};

module.exports = { protect };