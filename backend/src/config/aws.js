const {
  DynamoDBClient,
  ListTablesCommand
} = require('@aws-sdk/client-dynamodb');
const { S3Client } = require('@aws-sdk/client-s3');
const { SESClient } = require('@aws-sdk/client-ses');
const { TextractClient } = require('@aws-sdk/client-textract');
const { SNSClient } = require('@aws-sdk/client-sns');
const { AthenaClient } = require('@aws-sdk/client-athena');
const { CloudWatchClient } = require('@aws-sdk/client-cloudwatch');

const config = require('./env');

// AWS SDK Configuration
const awsConfig = {
  region: config.AWS_REGION,
  credentials: {
    accessKeyId: config.AWS_ACCESS_KEY_ID,
    secretAccessKey: config.AWS_SECRET_ACCESS_KEY
  }
};

// Initialize AWS Clients
const dynamoDBClient = new DynamoDBClient(awsConfig);
const s3Client = new S3Client(awsConfig);
const sesClient = new SESClient({
  region: config.SES_REGION,
  credentials: {
    accessKeyId: config.AWS_ACCESS_KEY_ID,
    secretAccessKey: config.AWS_SECRET_ACCESS_KEY
  }
});
const textractClient = new TextractClient(awsConfig);
const snsClient = new SNSClient(awsConfig);
const athenaClient = new AthenaClient(awsConfig);
const cloudwatchClient = new CloudWatchClient(awsConfig);

// Test AWS Connection
const testAWSConnection = async () => {
  try {
    const command = new ListTablesCommand({ Limit: 1 });
    await dynamoDBClient.send(command);
    console.log('✓ AWS DynamoDB connection established');
    return true;
  } catch (error) {
    console.error('✗ AWS DynamoDB connection failed:', error.message);
    return false;
  }
};

module.exports = {
  dynamoDBClient,
  s3Client,
  sesClient,
  textractClient,
  snsClient,
  athenaClient,
  cloudwatchClient,
  testAWSConnection,
  awsConfig
};
