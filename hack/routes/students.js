const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Material = require('../models/Material');
const { auth, isTeacher, isStudent } = require('../middleware/auth');

// @route   GET /api/students
// @desc    Get all students (for teacher dashboard)
// @access  Private (Teacher only)
router.get('/', auth, isTeacher, async (req, res) => {
    try {
        const students = await User.find({ role: 'student' })
            .select('-password')
            .sort({ lastActive: -1 });

        res.json({
            success: true,
            students
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error fetching students'
        });
    }
});

// @route   PUT /api/students/mode
// @desc    Update student learning mode
// @access  Private (Student only)
router.put('/mode', auth, isStudent, async (req, res) => {
    try {
        const { mode } = req.body;

        if (!['simple', 'standard', 'advanced'].includes(mode)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid mode'
            });
        }

        const user = await User.findById(req.userId);
        user.mode = mode;
        await user.save();

        res.json({
            success: true,
            message: 'Mode updated successfully',
            mode: user.mode
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating mode'
        });
    }
});

// @route   POST /api/students/progress
// @desc    Update student progress after quiz
// @access  Private (Student only)
router.post('/progress', auth, isStudent, async (req, res) => {
    try {
        const { materialId, score, mode } = req.body;

        const user = await User.findById(req.userId);

        // Add to history
        user.progress.history.push({
            materialId,
            score,
            date: new Date(),
            mode
        });

        // Update stats
        user.progress.quizzesTaken += 1;
        user.progress.completed += 1;

        // Calculate new average score
        const totalScore = user.progress.history.reduce((sum, item) => sum + item.score, 0);
        user.progress.avgScore = Math.round(totalScore / user.progress.history.length);

        await user.save();

        res.json({
            success: true,
            message: 'Progress updated successfully',
            progress: user.progress
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating progress'
        });
    }
});

// @route   GET /api/students/progress
// @desc    Get student's own progress
// @access  Private (Student only)
router.get('/progress', auth, isStudent, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('progress mode');

        res.json({
            success: true,
            progress: user.progress,
            mode: user.mode
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error fetching progress'
        });
    }
});

// @route   GET /api/students/analytics
// @desc    Get analytics for teacher dashboard
// @access  Private (Teacher only)
router.get('/analytics', auth, isTeacher, async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalMaterials = await Material.countDocuments({ teacherId: req.userId });

        const students = await User.find({ role: 'student' }).select('progress mode');

        const modeDistribution = {
            simple: students.filter(s => s.mode === 'simple').length,
            standard: students.filter(s => s.mode === 'standard').length,
            advanced: students.filter(s => s.mode === 'advanced').length
        };

        const totalQuizzes = students.reduce((sum, s) => sum + s.progress.quizzesTaken, 0);
        const avgScore = students.length > 0
            ? Math.round(students.reduce((sum, s) => sum + s.progress.avgScore, 0) / students.length)
            : 0;

        res.json({
            success: true,
            analytics: {
                totalStudents,
                totalMaterials,
                totalQuizzes,
                avgScore,
                modeDistribution
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error fetching analytics'
        });
    }
});

module.exports = router;
