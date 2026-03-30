const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Material = require('../models/Material');
const { auth, isTeacher } = require('../middleware/auth');

// Configure multer for PDF uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = './uploads/pdfs';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'material-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// @route   POST /api/materials/upload
// @desc    Upload a new material with PDF
// @access  Private (Teacher only)
router.post('/upload', auth, isTeacher, upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a PDF file'
            });
        }

        const { title } = req.body;
        const subject = req.body.subject || 'General';

        if (!title) {
            // Delete uploaded file if validation fails
            fs.unlinkSync(req.file.path);
            return res.status(400).json({
                success: false,
                message: 'Title is required'
            });
        }

        const material = new Material({
            title,
            subject,
            pdfPath: req.file.path,
            pdfName: req.file.originalname,
            teacherId: req.userId,
            teacherName: req.user.name
        });

        await material.save();

        res.status(201).json({
            success: true,
            message: 'Material uploaded successfully',
            material
        });
    } catch (err) {
        console.error(err);
        // Delete uploaded file if error occurs
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            success: false,
            message: 'Error uploading material'
        });
    }
});

// @route   PUT /api/materials/:id/explanations
// @desc    Add/update explanations for a material
// @access  Private (Teacher only)
router.put('/:id/explanations', auth, isTeacher, async (req, res) => {
    try {
        const { simple, standard, advanced } = req.body;

        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        // Check if teacher owns this material
        if (material.teacherId.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this material'
            });
        }

        if (simple) material.explanations.simple = simple;
        if (standard) material.explanations.standard = standard;
        if (advanced) material.explanations.advanced = advanced;

        await material.save();

        res.json({
            success: true,
            message: 'Explanations updated successfully',
            material
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating explanations'
        });
    }
});

// @route   PUT /api/materials/:id/quiz
// @desc    Add/update quiz for a material
// @access  Private (Teacher only)
router.put('/:id/quiz', auth, isTeacher, async (req, res) => {
    try {
        const { quiz } = req.body;

        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        // Check if teacher owns this material
        if (material.teacherId.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this material'
            });
        }

        material.quiz = quiz;
        await material.save();

        res.json({
            success: true,
            message: 'Quiz updated successfully',
            material
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating quiz'
        });
    }
});

// @route   GET /api/materials
// @desc    Get all materials
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const materials = await Material.find()
            .sort({ uploadDate: -1 })
            .select('-quiz'); // Don't send quiz data in list view

        res.json({
            success: true,
            materials
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error fetching materials'
        });
    }
});

// @route   GET /api/materials/:id
// @desc    Get single material by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        // Increment views
        material.views += 1;
        await material.save();

        res.json({
            success: true,
            material
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error fetching material'
        });
    }
});

// @route   DELETE /api/materials/:id
// @desc    Delete a material
// @access  Private (Teacher only)
router.delete('/:id', auth, isTeacher, async (req, res) => {
    try {
        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        // Check if teacher owns this material
        if (material.teacherId.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this material'
            });
        }

        // Delete PDF file
        if (fs.existsSync(material.pdfPath)) {
            fs.unlinkSync(material.pdfPath);
        }

        await Material.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Material deleted successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error deleting material'
        });
    }
});

module.exports = router;
