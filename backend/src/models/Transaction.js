const { v4: uuidv4 } = require('uuid');
const DynamoDBService = require('../utils/dynamodb');
const mockDB = require('../utils/mockdb');
const config = require('../config/env');

// Use mock DB in development mode
const usesDevDB = config.NODE_ENV === 'development';
const transactionsTable = new DynamoDBService(config.DYNAMODB_TABLE_TRANSACTIONS);

class TransactionModel {
  // Create Transaction
  static async create(userId, transactionData) {
    const transactionId = uuidv4();
    const transaction = {
      userId,
      transactionId,
      date: transactionData.date,
      amount: transactionData.amount,
      type: transactionData.type, // 'credit' or 'debit'
      merchant: transactionData.merchant,
      category: transactionData.category,
      description: transactionData.description || '',
      reference: transactionData.reference || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      processed: false,
      source: transactionData.source || 'manual' // 'manual', 'email', 'upload'
    };

    if (usesDevDB) {
      await mockDB.createTransaction(transaction);
    } else {
      await transactionsTable.createItem(transaction);
    }
    return transaction;
  }

  // Get User Transactions
  static async getByUserId(userId, limit = 20, lastEvaluatedKey = null) {
    if (usesDevDB) {
      return await mockDB.getTransactionsByUserId(userId, limit);
    }
    return transactionsTable.queryItems(
      'userId = :userId',
      {},
      { userId },
      limit,
      lastEvaluatedKey
    );
  }

  // Get Transaction by ID
  static async getById(userId, transactionId) {
    if (usesDevDB) {
      return await mockDB.getTransactionById(userId, transactionId);
    }
    const result = await transactionsTable.queryItems(
      'userId = :userId AND transactionId = :transactionId',
      {},
      { userId, transactionId },
      1
    );
    return result.items.length > 0 ? result.items[0] : null;
  }

  // Update Transaction
  static async update(userId, transactionId, updateData) {
    if (usesDevDB) {
      return await mockDB.updateTransaction(userId, transactionId, {
        ...updateData,
        updatedAt: new Date().toISOString()
      });
    }
    return transactionsTable.updateItem(
      { userId, transactionId },
      {
        ...updateData,
        updatedAt: new Date().toISOString()
      }
    );
  }

  // Delete Transaction
  static async delete(userId, transactionId) {
    if (usesDevDB) {
      return await mockDB.deleteTransaction(userId, transactionId);
    }
    return transactionsTable.deleteItem({ userId, transactionId });
  }

  // Search Transactions
  static async search(userId, filters) {
    let transactions;

    if (usesDevDB) {
      transactions = await mockDB.getTransactionsByUserId(userId, 1000);
      transactions = transactions.items || [];
    } else {
      let filterExpression = 'userId = :userId';
      const expressionAttributeValues = { userId };
      const expressionAttributeNames = {};

      if (filters.merchant) {
        filterExpression += ` AND merchant = :merchant`;
        expressionAttributeValues.merchant = filters.merchant;
      }

      if (filters.category) {
        filterExpression += ` AND category = :category`;
        expressionAttributeValues.category = filters.category;
      }

      if (filters.type) {
        filterExpression += ` AND #type = :type`;
        expressionAttributeNames['#type'] = 'type';
        expressionAttributeValues.type = filters.type;
      }

      const result = await transactionsTable.scanItems(
        filterExpression,
        expressionAttributeNames,
        expressionAttributeValues,
        filters.limit || 20
      );
      transactions = result.items;
    }

    // Client-side filtering for date range
    if (filters.startDate || filters.endDate) {
      transactions = transactions.filter(item => {
        const itemDate = new Date(item.date);
        if (filters.startDate && itemDate < new Date(filters.startDate)) return false;
        if (filters.endDate && itemDate > new Date(filters.endDate)) return false;
        return true;
      });
    }

    // Client-side filtering for merchant/category/type
    if (filters.merchant) {
      transactions = transactions.filter(t => t.merchant === filters.merchant);
    }
    if (filters.category) {
      transactions = transactions.filter(t => t.category === filters.category);
    }
    if (filters.type) {
      transactions = transactions.filter(t => t.type === filters.type);
    }

    return {
      items: transactions.slice(0, filters.limit || 20),
      count: transactions.length
    };
  }

  // Get Statistics
  static async getStatistics(userId, startDate, endDate) {
    let allTransactions;

    if (usesDevDB) {
      const result = await mockDB.getTransactionsByUserId(userId, 1000);
      allTransactions = result.items || [];
    } else {
      const result = await transactionsTable.queryItems(
        'userId = :userId',
        {},
        { userId }
      );
      allTransactions = result.items;
    }

    const transactions = allTransactions.filter(t => {
      const date = new Date(t.date);
      return date >= new Date(startDate) && date <= new Date(endDate);
    });

    const stats = {
      totalTransactions: transactions.length,
      totalIncome: 0,
      totalExpense: 0,
      avgTransaction: 0,
      byCategory: {},
      byMerchant: {},
      byMonth: {}
    };

    transactions.forEach(t => {
      if (t.type === 'credit') {
        stats.totalIncome += t.amount;
      } else {
        stats.totalExpense += t.amount;
      }

      // Category stats
      stats.byCategory[t.category] = (stats.byCategory[t.category] || 0) + t.amount;

      // Merchant stats
      stats.byMerchant[t.merchant] = (stats.byMerchant[t.merchant] || 0) + t.amount;

      // Monthly stats
      const month = new Date(t.date).toISOString().slice(0, 7);
      stats.byMonth[month] = stats.byMonth[month] || { income: 0, expense: 0 };
      if (t.type === 'credit') {
        stats.byMonth[month].income += t.amount;
      } else {
        stats.byMonth[month].expense += t.amount;
      }
    });

    stats.avgTransaction = transactions.length > 0 
      ? (stats.totalIncome + stats.totalExpense) / transactions.length 
      : 0;

    return stats;
  }
}

module.exports = TransactionModel;
