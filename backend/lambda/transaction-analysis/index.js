const { DynamoDBClient, PutItemCommand, UpdateItemCommand, GetItemCommand } = require('@aws-sdk/client-dynamodb');
const { TextractClient, GetDocumentAnalysisCommand } = require('@aws-sdk/client-textract');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
const { marshall, unmarshall } = require('@aws-sdk/util-dynamodb');
const { v4: uuidv4 } = require('uuid');

const dynamoDB = new DynamoDBClient({ region: process.env.AWS_REGION });
const textract = new TextractClient({ region: process.env.AWS_REGION });
const sns = new SNSClient({ region: process.env.AWS_REGION });

/**
 * Lambda Function 2: Transaction Analysis
 * Triggered by SNS when documents are processed
 * Extracts transaction data using Textract results
 */
exports.handler = async (event) => {
  console.log('Transaction Analysis Lambda triggered:', JSON.stringify(event, null, 2));

  try {
    for (const record of event.Records) {
      const message = JSON.parse(record.Sns.Message);
      
      const userId = message.userId;
      const uploadId = message.uploadId;
      const textractJobId = message.textractJobId;

      console.log(`Analyzing transactions for upload ${uploadId}`);

      try {
        // Get Textract results
        const textractParams = { JobId: textractJobId };
        const textractResults = await textract.send(
          new GetDocumentAnalysisCommand(textractParams)
        );

        // Extract transaction data from Textract response
        const transactions = parseTransactionData(textractResults, userId, uploadId);

        console.log(`Extracted ${transactions.length} transactions`);

        // Store transactions in DynamoDB
        for (const transaction of transactions) {
          await dynamoDB.send(new PutItemCommand({
            TableName: process.env.DYNAMODB_TABLE_TRANSACTIONS,
            Item: marshall(transaction)
          }));
        }

        // Update upload status
        await dynamoDB.send(new UpdateItemCommand({
          TableName: process.env.DYNAMODB_TABLE_UPLOADS,
          Key: marshall({ userId, uploadId }),
          UpdateExpression: 'SET #status = :status, #transactionCount = :count, updatedAt = :timestamp',
          ExpressionAttributeNames: {
            '#status': 'status',
            '#transactionCount': 'transactionCount'
          },
          ExpressionAttributeValues: marshall({
            ':status': 'completed',
            ':count': transactions.length,
            ':timestamp': new Date().toISOString()
          })
        }));

        // Publish completion event
        await sns.send(new PublishCommand({
          TopicArn: process.env.SNS_TOPIC_TRANSACTIONS,
          Message: JSON.stringify({
            userId,
            uploadId,
            transactionCount: transactions.length,
            status: 'completed',
            timestamp: new Date().toISOString()
          }),
          Subject: 'Transactions Extracted and Stored'
        }));

      } catch (analysisError) {
        console.error(`Error analyzing transactions:`, analysisError);

        // Update upload status to error
        await dynamoDB.send(new UpdateItemCommand({
          TableName: process.env.DYNAMODB_TABLE_UPLOADS,
          Key: marshall({ userId, uploadId }),
          UpdateExpression: 'SET #status = :status, #error = :error, updatedAt = :timestamp',
          ExpressionAttributeNames: {
            '#status': 'status',
            '#error': 'error'
          },
          ExpressionAttributeValues: marshall({
            ':status': 'error',
            ':error': analysisError.message,
            ':timestamp': new Date().toISOString()
          })
        }));
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Transaction analysis completed'
      })
    };
  } catch (error) {
    console.error('Transaction Analysis Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: 'Error analyzing transactions',
        error: error.message
      })
    };
  }
};

/**
 * Parse transaction data from Textract results
 */
function parseTransactionData(textractResults, userId, uploadId) {
  const transactions = [];
  const blocks = textractResults.Blocks || [];

  // Parse text blocks to extract transaction information
  let currentTransaction = {};
  let lineCount = 0;

  for (const block of blocks) {
    if (block.BlockType === 'LINE') {
      const text = block.Text || '';
      lineCount++;

      // Pattern matching for transaction data
      // This is simplified - actual implementation would need more robust parsing
      
      const datePattern = /(\d{1,2}\/\d{1,2}\/\d{2,4})/;
      const amountPattern = /\$?([\d,]+\.\d{2})/;
      const transactionTypes = ['debit', 'credit', 'withdrawal', 'deposit'];

      if (datePattern.test(text)) {
        currentTransaction.date = new Date(text.match(datePattern)[1]).toISOString();
      }

      if (amountPattern.test(text)) {
        currentTransaction.amount = parseFloat(text.match(amountPattern)[1].replace(/,/g, ''));
      }

      transactionTypes.forEach(type => {
        if (text.toLowerCase().includes(type)) {
          currentTransaction.type = type.includes('withdrawal') || type === 'debit' ? 'debit' : 'credit';
        }
      });

      currentTransaction.merchant = text.substring(0, 50); // Simplified merchant extraction
      currentTransaction.description = text;

      // Create transaction record when we have enough data
      if (lineCount % 5 === 0 && currentTransaction.date && currentTransaction.amount) {
        const transaction = {
          userId,
          transactionId: uuidv4(),
          uploadId,
          date: currentTransaction.date,
          amount: currentTransaction.amount,
          type: currentTransaction.type || 'debit',
          merchant: currentTransaction.merchant || 'Unknown',
          category: classifyCategory(currentTransaction.merchant),
          description: currentTransaction.description,
          source: 'email',
          processed: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        transactions.push(transaction);
        currentTransaction = {};
      }
    }
  }

  return transactions;
}

/**
 * Classify transaction category based on merchant name
 */
function classifyCategory(merchant) {
  const categoryMap = {
    'grocery': ['whole', 'trader', 'safeway', 'kroger'],
    'dining': ['restaurant', 'cafe', 'pizza', 'burger', 'starbucks'],
    'utilities': ['electric', 'gas', 'water', 'internet'],
    'transportation': ['uber', 'lyft', 'gas', 'parking', 'metro'],
    'entertainment': ['movie', 'netflix', 'spotify', 'game'],
    'shopping': ['amazon', 'mall', 'store', 'walmart', 'target'],
    'healthcare': ['hospital', 'pharmacy', 'clinic', 'doctor'],
    'other': []
  };

  const merchantLower = (merchant || '').toLowerCase();
  
  for (const [category, keywords] of Object.entries(categoryMap)) {
    if (keywords.some(keyword => merchantLower.includes(keyword))) {
      return category;
    }
  }

  return 'other';
}
