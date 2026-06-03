const { s3Client } = require('../config/aws');
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const TransactionModel = require('../models/Transaction');
const config = require('../config/env');
const { v4: uuidv4 } = require('uuid');

class ReportController {
  // Generate CSV Report
  static async generateReport(req, res, next) {
    try {
      const userId = req.user.userId;
      const { startDate, endDate } = req.body;

      const start = new Date(startDate);
      const end = new Date(endDate);

      // Get transactions
      const result = await TransactionModel.getByUserId(userId, 1000);
      const transactions = result.items.filter(t => {
        const date = new Date(t.date);
        return date >= start && date <= end;
      });

      // Generate CSV
      const headers = ['Date', 'Merchant', 'Category', 'Type', 'Amount', 'Description', 'Reference'];
      const csvContent = [
        headers.join(','),
        ...transactions.map(t =>
          [
            t.date,
            `"${t.merchant}"`,
            t.category,
            t.type,
            t.amount,
            `"${t.description}"`,
            t.reference
          ].join(',')
        )
      ].join('\n');

      // Upload to S3
      const reportId = uuidv4();
      const s3Key = `reports/${userId}/${reportId}.csv`;

      const params = {
        Bucket: config.S3_BUCKET_REPORTS,
        Key: s3Key,
        Body: Buffer.from(csvContent),
        ContentType: 'text/csv',
        Metadata: {
          userId,
          reportId,
          generatedAt: new Date().toISOString()
        }
      };

      await s3Client.send(new PutObjectCommand(params));

      res.status(201).json({
        success: true,
        message: 'Report generated successfully',
        data: {
          reportId,
          fileName: `report-${reportId}.csv`,
          rowCount: transactions.length,
          s3Key,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Report Status
  static async getReportStatus(req, res, next) {
    try {
      const { reportId } = req.params;

      // In production, you might store report metadata in DynamoDB
      res.status(200).json({
        success: true,
        data: {
          reportId,
          status: 'completed',
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ReportController;
