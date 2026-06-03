const { s3Client } = require('../config/aws');
const { PutObjectCommand, GetObjectCommand, ListObjectsCommand } = require('@aws-sdk/client-s3');
const config = require('../config/env');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

class UploadController {
  // Upload Bank Statement
  static async uploadStatement(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file provided'
        });
      }

      const userId = req.user.userId;
      const file = req.file;
      const uploadId = uuidv4();

      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'image/png',
        'image/jpeg',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];

      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid file type. Only PDF, PNG, JPEG, and Excel files are allowed.'
        });
      }

      // Upload to S3
      const s3Key = `uploads/${userId}/${uploadId}/${file.originalname}`;
      const fileContent = fs.readFileSync(file.path);

      const params = {
        Bucket: config.S3_BUCKET_UPLOADS,
        Key: s3Key,
        Body: fileContent,
        ContentType: file.mimetype,
        Metadata: {
          userId,
          uploadId,
          originalName: file.originalname
        }
      };

      await s3Client.send(new PutObjectCommand(params));

      // Clean up local file
      fs.unlinkSync(file.path);

      res.status(201).json({
        success: true,
        message: 'File uploaded successfully',
        data: {
          uploadId,
          fileName: file.originalname,
          fileSize: file.size,
          s3Key,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Upload History
  static async getUploadHistory(req, res, next) {
    try {
      const userId = req.user.userId;
      const prefix = `uploads/${userId}/`;

      const params = {
        Bucket: config.S3_BUCKET_UPLOADS,
        Prefix: prefix
      };

      const response = await s3Client.send(new ListObjectsCommand(params));
      const uploads = response.Contents ? response.Contents.map(obj => ({
        key: obj.Key,
        size: obj.Size,
        lastModified: obj.LastModified
      })) : [];

      res.status(200).json({
        success: true,
        data: { uploads }
      });
    } catch (error) {
      next(error);
    }
  }

  // Download Report
  static async downloadReport(req, res, next) {
    try {
      const userId = req.user.userId;
      const { reportId } = req.params;

      const s3Key = `reports/${userId}/${reportId}.csv`;

      const params = {
        Bucket: config.S3_BUCKET_REPORTS,
        Key: s3Key
      };

      const response = await s3Client.send(new GetObjectCommand(params));
      const body = await response.Body.transformToString();

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="report-${reportId}.csv"`);
      res.status(200).send(body);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UploadController;
