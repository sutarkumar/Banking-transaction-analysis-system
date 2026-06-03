const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const UploadController = require('../controllers/uploadController');
const config = require('../config/env');

// Configure Multer
const upload = multer({
  dest: config.UPLOAD_DIR,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Upload Bank Statement
router.post('/statement', upload.single('file'), UploadController.uploadStatement);

// Get Upload History
router.get('/history', UploadController.getUploadHistory);

// Download Report
router.get('/report/:reportId', UploadController.downloadReport);

module.exports = router;
