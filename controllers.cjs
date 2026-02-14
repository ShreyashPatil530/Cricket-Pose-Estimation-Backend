const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { Analysis } = require('../models/Analysis');
const { generateCricketReport } = require('../utils/groqClient');

const uploadAndProcess = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No video file uploaded' });
        }

        const { filename, path: inputPath } = req.file;
        const outputDir = path.join(__dirname, '../../public/processed');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const outputVideoPath = path.join(outputDir, `processed_${filename}.mp4`);
        const outputCsvPath = path.join(outputDir, `data_${filename}.csv`);

        const analysis = new Analysis({
            fileName: filename,
            originalFilePath: inputPath,
            status: 'processing'
        });
        await analysis.save();

        const pythonScript = path.join(__dirname, '../../scripts/pose_analysis.py');
        const pythonProcess = spawn('python', [
            pythonScript,
            '--input', inputPath,
            '--output', outputVideoPath,
            '--csv', outputCsvPath
        ]);

        pythonProcess.on('close', async (code) => {
            if (code === 0) {
                const csvData = fs.readFileSync(outputCsvPath, 'utf8');
                const report = await generateCricketReport(csvData.split('\n').slice(0, 100).join('\n'));

                await Analysis.findByIdAndUpdate(analysis._id, {
                    status: 'completed',
                    processedFilePath: outputVideoPath,
                    csvFilePath: outputCsvPath,
                    aiReport: report
                });
            } else {
                await Analysis.findByIdAndUpdate(analysis._id, { status: 'failed' });
            }
        });

        res.status(202).json({
            message: 'Processing started',
            analysisId: analysis._id
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getAnalysis = async (req, res) => {
    try {
        const { id } = req.params;
        const analysis = await Analysis.findById(id);
        if (!analysis) return res.status(404).json({ message: 'Not found' });
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = { uploadAndProcess, getAnalysis };
