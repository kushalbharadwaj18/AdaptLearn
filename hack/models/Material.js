const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    pdfPath: {
        type: String,
        required: true
    },
    pdfName: {
        type: String,
        required: true
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    teacherName: {
        type: String,
        required: true
    },
    explanations: {
        simple: { type: String, default: '' },
        standard: { type: String, default: '' },
        advanced: { type: String, default: '' }
    },
    quiz: [{
        question: String,
        options: [String],
        correctAnswer: Number,
        mode: { type: String, enum: ['simple', 'standard', 'advanced'] }
    }],
    uploadDate: {
        type: Date,
        default: Date.now
    },
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Material', materialSchema);
