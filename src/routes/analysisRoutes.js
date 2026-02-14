const { Router } = require('express');
const multer = require('multer');
const path = require('path');
const { uploadAndProcess, getAnalysis } = require('../controllers/analysisController');

const router = Router();
const upload = multer({ dest: path.join(__dirname, '../../uploads/') });

router.post('/upload', upload.single('video'), uploadAndProcess);
router.get('/:id', getAnalysis);

module.exports = router;
