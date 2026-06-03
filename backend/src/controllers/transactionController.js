const TransactionModel = require('../models/Transaction');

class TransactionController {
  // Create Transaction
  static async create(req, res, next) {
    try {
      const userId = req.user.userId;
      const transaction = await TransactionModel.create(userId, req.body);

      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        data: { transaction }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get User Transactions
  static async getUserTransactions(req, res, next) {
    try {
      const userId = req.user.userId;
      const limit = parseInt(req.query.limit) || 20;
      const offset = parseInt(req.query.offset) || 0;

      const result = await TransactionModel.getByUserId(userId, limit, offset);

      res.status(200).json({
        success: true,
        data: {
          transactions: result.items,
          hasMore: result.lastEvaluatedKey != null,
          nextOffset: result.lastEvaluatedKey ? offset + limit : null
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Transaction by ID
  static async getById(req, res, next) {
    try {
      const userId = req.user.userId;
      const { transactionId } = req.params;

      const transaction = await TransactionModel.getById(userId, transactionId);

      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      res.status(200).json({
        success: true,
        data: { transaction }
      });
    } catch (error) {
      next(error);
    }
  }

  // Update Transaction
  static async update(req, res, next) {
    try {
      const userId = req.user.userId;
      const { transactionId } = req.params;

      const updatedTransaction = await TransactionModel.update(
        userId,
        transactionId,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Transaction updated successfully',
        data: { transaction: updatedTransaction }
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete Transaction
  static async delete(req, res, next) {
    try {
      const userId = req.user.userId;
      const { transactionId } = req.params;

      await TransactionModel.delete(userId, transactionId);

      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // Search Transactions
  static async search(req, res, next) {
    try {
      const userId = req.user.userId;
      const result = await TransactionModel.search(userId, req.query);

      res.status(200).json({
        success: true,
        data: {
          transactions: result.items,
          count: result.count
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TransactionController;
