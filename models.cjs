const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
    fileName: { type: String, required: true },
    originalFilePath: { type: String, required: true },
    processedFilePath: { type: String },
    csvFilePath: { type: String },
    status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
    metrics: {
        avgKneeAngle: Number,
        avgElbowAngle: Number,
        avgHipFlexion: Number,
    },
    aiReport: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = {
    Analysis: mongoose.model('Analysis', analysisSchema)
};
