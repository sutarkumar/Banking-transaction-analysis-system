const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/analyticsController');

// Get Dashboard Statistics
router.get('/dashboard', AnalyticsController.getDashboardStats);

// Get Monthly Analytics
router.get('/monthly', AnalyticsController.getMonthlyAnalytics);

// Get Category Analytics
router.get('/category', AnalyticsController.getCategoryAnalytics);

// Get Merchant Analytics
router.get('/merchant', AnalyticsController.getMerchantAnalytics);

// Execute Athena Query
router.post('/query', AnalyticsController.executeAthenaQuery);

// Get Query Results
router.get('/query/:queryExecutionId', AnalyticsController.getQueryResults);

module.exports = router;
