const express = require('express');
const router = express.Router();
const TransactionController = require('../controllers/transactionController');
const validateRequest = require('../middleware/validation');
const { transactionValidators } = require('../validators');

// Create Transaction
router.post('/', validateRequest(transactionValidators.create), TransactionController.create);

// Get User Transactions
router.get('/', TransactionController.getUserTransactions);

// Search Transactions
router.get('/search', validateRequest(transactionValidators.search), TransactionController.search);

// Get Transaction by ID
router.get('/:transactionId', TransactionController.getById);

// Update Transaction
router.put('/:transactionId', validateRequest(transactionValidators.update), TransactionController.update);

// Delete Transaction
router.delete('/:transactionId', TransactionController.delete);

module.exports = router;
