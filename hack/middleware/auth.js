const User = require('../models/User');

// Simple session-based authentication middleware
const auth = async (req, res, next) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                message: 'Please log in to access this resource'
            });
        }

        const user = await User.findById(req.session.userId).select('-password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        req.user = user;
        req.userId = req.session.userId;
        next();
    } catch (err) {
        res.status(401).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

// Check if user is teacher
const isTeacher = (req, res, next) => {
    if (req.user.role !== 'teacher') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Teacher role required.'
        });
    }
    next();
};

// Check if user is student
const isStudent = (req, res, next) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Student role required.'
        });
    }
    next();
};

module.exports = { auth, isTeacher, isStudent };
