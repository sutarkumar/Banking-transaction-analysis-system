const TransactionModel = require('../models/Transaction');
const { athenaClient } = require('../config/aws');
const { StartQueryExecutionCommand, GetQueryExecutionCommand } = require('@aws-sdk/client-athena');
const config = require('../config/env');

class AnalyticsController {
  // Get Dashboard Statistics
  static async getDashboardStats(req, res, next) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate } = req.query;

      const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const end = endDate ? new Date(endDate) : new Date();

      const stats = await TransactionModel.getStatistics(userId, start, end);

      res.status(200).json({
        success: true,
        data: {
          period: { start, end },
          statistics: stats
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Monthly Analytics
  static async getMonthlyAnalytics(req, res, next) {
    try {
      const userId = req.user.userId;
      const { months = 12 } = req.query;

      const monthsArray = [];
      for (let i = months - 1; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        monthsArray.push(`${year}-${month}`);
      }

      const result = await TransactionModel.getByUserId(userId, 1000);
      const monthlyData = {};

      monthsArray.forEach(month => {
        monthlyData[month] = { income: 0, expense: 0, transactions: 0 };
      });

      if (result && result.items && Array.isArray(result.items)) {
        result.items.forEach(t => {
          if (t && t.date) {
            const month = String(t.date).slice(0, 7);
            if (monthlyData[month]) {
              if (t.type === 'credit') {
                monthlyData[month].income += t.amount || 0;
              } else {
                monthlyData[month].expense += t.amount || 0;
              }
              monthlyData[month].transactions += 1;
            }
          }
        });
      }

      const data = monthsArray.map(month => ({
        month,
        ...monthlyData[month]
      }));

      res.status(200).json({
        success: true,
        data: { monthlyAnalytics: data }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Category Analytics
  static async getCategoryAnalytics(req, res, next) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate } = req.query;

      const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const end = endDate ? new Date(endDate) : new Date();

      const stats = await TransactionModel.getStatistics(userId, start, end);

      const categoryData = Object.entries(stats.byCategory).map(([category, amount]) => ({
        category,
        amount,
        percentage: ((amount / (stats.totalIncome + stats.totalExpense)) * 100).toFixed(2)
      }));

      res.status(200).json({
        success: true,
        data: { categoryAnalytics: categoryData }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Merchant Analytics
  static async getMerchantAnalytics(req, res, next) {
    try {
      const userId = req.user.userId;
      const { limit = 10, startDate, endDate } = req.query;

      const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const end = endDate ? new Date(endDate) : new Date();

      const stats = await TransactionModel.getStatistics(userId, start, end);

      const merchantData = Object.entries(stats.byMerchant)
        .map(([merchant, amount]) => ({
          merchant,
          amount,
          percentage: ((amount / (stats.totalIncome + stats.totalExpense)) * 100).toFixed(2)
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, parseInt(limit));

      res.status(200).json({
        success: true,
        data: { merchantAnalytics: merchantData }
      });
    } catch (error) {
      next(error);
    }
  }

  // Execute Athena Query
  static async executeAthenaQuery(req, res, next) {
    try {
      const { query } = req.body;

      const params = {
        QueryString: query,
        QueryExecutionContext: { Database: config.ATHENA_DATABASE },
        ResultConfiguration: { OutputLocation: config.ATHENA_OUTPUT_LOCATION }
      };

      const response = await athenaClient.send(new StartQueryExecutionCommand(params));

      res.status(200).json({
        success: true,
        message: 'Query execution started',
        data: { queryExecutionId: response.QueryExecutionId }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Query Results
  static async getQueryResults(req, res, next) {
    try {
      const { queryExecutionId } = req.params;

      const params = { QueryExecutionId: queryExecutionId };
      const response = await athenaClient.send(new GetQueryExecutionCommand(params));

      res.status(200).json({
        success: true,
        data: { queryExecution: response.QueryExecution }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AnalyticsController;
