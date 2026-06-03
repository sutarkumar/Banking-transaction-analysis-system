const AWS = require('aws-sdk');
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { TextractClient, StartDocumentAnalysisCommand, GetDocumentAnalysisCommand } = require('@aws-sdk/client-textract');
const { SESClient, GetAccountSendingEnabledAttributesCommand } = require('@aws-sdk/client-ses');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
const { marshall } = require('@aws-sdk/util-dynamodb');
const { v4: uuidv4 } = require('uuid');

const dynamoDB = new DynamoDBClient({ region: process.env.AWS_REGION });
const s3 = new S3Client({ region: process.env.AWS_REGION });
const textract = new TextractClient({ region: process.env.AWS_REGION });
const sns = new SNSClient({ region: process.env.AWS_REGION });

/**
 * Lambda Function 1: Email Processing
 * Triggered by SES on email reception
 * Processes bank statement emails and extracts transaction data
 */
exports.handler = async (event) => {
  console.log('Email Processing Lambda triggered:', JSON.stringify(event, null, 2));

  try {
    // Parse SES message
    const message = event.Records[0].Sns.Message;
    const emailData = JSON.parse(message);

    const userId = emailData.userId;
    const from = emailData.from;
    const subject = emailData.subject;
    const attachments = emailData.attachments || [];

    console.log(`Processing email for user ${userId}`);

    let processedTransactions = [];

    // Process each attachment
    for (const attachment of attachments) {
      try {
        // Get file from S3
        const s3Params = {
          Bucket: process.env.S3_BUCKET_UPLOADS,
          Key: attachment.key
        };

        const s3Data = await s3.send(new GetObjectCommand(s3Params));
        const documentId = uuidv4();

        // Trigger Textract for document analysis
        const textractParams = {
          ClientRequestToken: documentId,
          DocumentLocation: {
            S3Object: {
              Bucket: process.env.S3_BUCKET_UPLOADS,
              Name: attachment.key
            }
          }
        };

        const textractResponse = await textract.send(
          new StartDocumentAnalysisCommand(textractParams)
        );

        console.log(`Textract job started: ${textractResponse.JobId}`);

        // Store processing record
        const uploadRecord = {
          userId,
          uploadId: documentId,
          fileName: attachment.filename,
          source: 'email',
          emailFrom: from,
          emailSubject: subject,
          status: 'processing',
          textractJobId: textractResponse.JobId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        await dynamoDB.send(new PutItemCommand({
          TableName: process.env.DYNAMODB_TABLE_UPLOADS,
          Item: marshall(uploadRecord)
        }));

        // Publish event to SNS for transaction analysis
        await sns.send(new PublishCommand({
          TopicArn: process.env.SNS_TOPIC_TRANSACTIONS,
          Message: JSON.stringify({
            userId,
            uploadId: documentId,
            textractJobId: textractResponse.JobId,
            documentType: 'bank_statement',
            source: 'email',
            timestamp: new Date().toISOString()
          }),
          Subject: 'Bank Statement Email Processed'
        }));

        processedTransactions.push({
          uploadId: documentId,
          textractJobId: textractResponse.JobId
        });
      } catch (attachmentError) {
        console.error(`Error processing attachment:`, attachmentError);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Email processed successfully',
        processedAttachments: processedTransactions.length,
        data: processedTransactions
      })
    };
  } catch (error) {
    console.error('Email Processing Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: 'Error processing email',
        error: error.message
      })
    };
  }
};
