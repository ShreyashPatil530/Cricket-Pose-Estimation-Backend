const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const Analysis = require('../models/Analysis');
const { generateCricketReport } = require('../utils/groqClient');

const uploadAndProcess = async (req, res) => {
    console.log('--- Upload Request Started ---');
    try {
        if (!req.file) {
            console.log('No file received in req.file');
            return res.status(400).json({ message: 'No video uploaded' });
        }

        const { filename, path: inputPath } = req.file;
        console.log('File uploaded to:', inputPath);

        const outputDir = path.join(__dirname, '../../public/processed');
        if (!fs.existsSync(outputDir)) {
            console.log('Creating output directory:', outputDir);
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
        console.log('Created analysis record:', analysis._id);

        const pythonScript = path.resolve(path.join(__dirname, '../../scripts/pose_analysis.py'));
        console.log('Spawning Python with script:', pythonScript);

        const pythonProcess = spawn('python', [
            pythonScript,
            '--input', inputPath,
            '--output', outputVideoPath,
            '--csv', outputCsvPath
        ]);

        let pythonOutput = '';
        let pythonError = '';

        pythonProcess.stdout.on('data', (data) => {
            const out = data.toString();
            pythonOutput += out;
            console.log(`Python STDOUT: ${out}`);
        });

        pythonProcess.stderr.on('data', (data) => {
            const err = data.toString();
            pythonError += err;
            console.error(`Python STDERR: ${err}`);
        });

        pythonProcess.on('close', async (code) => {
            console.log(`Python process closed with code ${code}`);
            if (code === 0) {
                try {
                    const csvData = fs.readFileSync(outputCsvPath, 'utf8');
                    const report = await generateCricketReport(csvData.split('\n').slice(0, 50).join('\n'));
                    await Analysis.findByIdAndUpdate(analysis._id, {
                        status: 'completed',
                        processedFilePath: `/public/processed/processed_${filename}.mp4`,
                        csvFilePath: `/public/processed/data_${filename}.csv`,
                        aiReport: report
                    });
                    console.log('Analysis completed successfully and record updated.');
                } catch (reportErr) {
                    console.error('Error generating report or updating record:', reportErr);
                    await Analysis.findByIdAndUpdate(analysis._id, { status: 'failed' });
                }
            } else {
                console.error(`Analysis failed. Python Output: ${pythonOutput} | Errors: ${pythonError}`);
                await Analysis.findByIdAndUpdate(analysis._id, { status: 'failed' });
            }
        });

        res.status(202).json({ analysisId: analysis._id });
    } catch (err) {
        console.error('Global Controller Error:', err);
        res.status(500).json({ error: err.message });
    }
};

const getAnalysis = async (req, res) => {
    try {
        const analysis = await Analysis.findById(req.params.id);
        res.json(analysis);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { uploadAndProcess, getAnalysis };
