require('dotenv').config();

module.exports = {
  // Server Config
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,
  
  // JWT Config
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  
  // AWS Config
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  
  // DynamoDB Config
  DYNAMODB_TABLE_USERS: process.env.DYNAMODB_TABLE_USERS || 'banking-users',
  DYNAMODB_TABLE_TRANSACTIONS: process.env.DYNAMODB_TABLE_TRANSACTIONS || 'banking-transactions',
  DYNAMODB_TABLE_UPLOADS: process.env.DYNAMODB_TABLE_UPLOADS || 'banking-uploads',
  
  // S3 Config
  S3_BUCKET_UPLOADS: process.env.S3_BUCKET_UPLOADS || 'banking-uploads',
  S3_BUCKET_REPORTS: process.env.S3_BUCKET_REPORTS || 'banking-reports',
  
  // SES Config
  SES_EMAIL_SENDER: process.env.SES_EMAIL_SENDER || 'noreply@banking.example.com',
  SES_REGION: process.env.SES_REGION || 'us-east-1',
  
  // Lambda Config
  LAMBDA_FUNCTION_EMAIL_PROCESSING: process.env.LAMBDA_FUNCTION_EMAIL_PROCESSING || 'email-processing-lambda',
  LAMBDA_FUNCTION_TRANSACTION_ANALYSIS: process.env.LAMBDA_FUNCTION_TRANSACTION_ANALYSIS || 'transaction-analysis-lambda',
  
  // SNS Config
  SNS_TOPIC_TRANSACTIONS: process.env.SNS_TOPIC_TRANSACTIONS || 'arn:aws:sns:us-east-1:123456789:banking-transactions',
  
  // Athena Config
  ATHENA_OUTPUT_LOCATION: process.env.ATHENA_OUTPUT_LOCATION || 's3://banking-reports/athena-results/',
  ATHENA_DATABASE: process.env.ATHENA_DATABASE || 'banking_db',
  
  // Multer Config
  UPLOAD_SIZE_LIMIT: process.env.UPLOAD_SIZE_LIMIT || '50mb',
  
  // CORS Config
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  
  // File Upload Config
  UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
  
  // Validation
  VALIDATE_ENV: () => {
    const required = ['JWT_SECRET', 'AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'];
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      console.error(`Missing required environment variables: ${missing.join(', ')}`);
      if (process.env.NODE_ENV === 'production') {
        process.exit(1);
      }
    }
  }
};
