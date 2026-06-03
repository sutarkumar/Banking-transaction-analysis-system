const express = require('express');
const router = express.Router();
const ReportController = require('../controllers/reportController');

// Generate Report
router.post('/generate', ReportController.generateReport);

// Get Report Status
router.get('/:reportId', ReportController.getReportStatus);

module.exports = router;
