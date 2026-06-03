const { v4: uuidv4 } = require('uuid');
const {
  DynamoDBClient,
  PutItemCommand,
  GetItemCommand,
  UpdateItemCommand,
  QueryCommand,
  DeleteItemCommand,
  ScanCommand
} = require('@aws-sdk/client-dynamodb');
const { marshall, unmarshall } = require('@aws-sdk/util-dynamodb');
const { dynamoDBClient } = require('../config/aws');
const config = require('../config/env');

class DynamoDBService {
  constructor(tableName) {
    this.tableName = tableName;
    this.client = dynamoDBClient;
  }

  // Create Item
  async createItem(item) {
    try {
      const params = {
        TableName: this.tableName,
        Item: marshall(item)
      };
      await this.client.send(new PutItemCommand(params));
      return { success: true, data: item };
    } catch (error) {
      console.error('DynamoDB CreateItem Error:', error);
      throw error;
    }
  }

  // Get Item
  async getItem(key) {
    try {
      const params = {
        TableName: this.tableName,
        Key: marshall(key)
      };
      const response = await this.client.send(new GetItemCommand(params));
      return response.Item ? unmarshall(response.Item) : null;
    } catch (error) {
      console.error('DynamoDB GetItem Error:', error);
      throw error;
    }
  }

  // Update Item
  async updateItem(key, updateData) {
    try {
      const updateExpression = [];
      const expressionAttributeNames = {};
      const expressionAttributeValues = {};
      let counter = 0;

      for (const [k, v] of Object.entries(updateData)) {
        updateExpression.push(`#attr${counter} = :val${counter}`);
        expressionAttributeNames[`#attr${counter}`] = k;
        expressionAttributeValues[`:val${counter}`] = v;
        counter++;
      }

      const params = {
        TableName: this.tableName,
        Key: marshall(key),
        UpdateExpression: `SET ${updateExpression.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: marshall(expressionAttributeValues),
        ReturnValues: 'ALL_NEW'
      };

      const response = await this.client.send(new UpdateItemCommand(params));
      return unmarshall(response.Attributes);
    } catch (error) {
      console.error('DynamoDB UpdateItem Error:', error);
      throw error;
    }
  }

  // Query Items
  async queryItems(keyConditionExpression, expressionAttributeNames = {}, expressionAttributeValues = {}, limit = 20, exclusiveStartKey = null) {
    try {
      const params = {
        TableName: this.tableName,
        KeyConditionExpression: keyConditionExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: marshall(expressionAttributeValues),
        Limit: limit,
        ScanIndexForward: false
      };

      if (exclusiveStartKey) {
        params.ExclusiveStartKey = marshall(exclusiveStartKey);
      }

      const response = await this.client.send(new QueryCommand(params));
      return {
        items: response.Items ? response.Items.map(item => unmarshall(item)) : [],
        lastEvaluatedKey: response.LastEvaluatedKey ? unmarshall(response.LastEvaluatedKey) : null
      };
    } catch (error) {
      console.error('DynamoDB QueryItems Error:', error);
      throw error;
    }
  }

  // Scan Items
  async scanItems(filterExpression = null, expressionAttributeNames = {}, expressionAttributeValues = {}, limit = 20) {
    try {
      const params = {
        TableName: this.tableName,
        Limit: limit
      };

      if (filterExpression) {
        params.FilterExpression = filterExpression;
        params.ExpressionAttributeNames = expressionAttributeNames;
        params.ExpressionAttributeValues = marshall(expressionAttributeValues);
      }

      const response = await this.client.send(new ScanCommand(params));
      return {
        items: response.Items ? response.Items.map(item => unmarshall(item)) : [],
        count: response.Count,
        scannedCount: response.ScannedCount
      };
    } catch (error) {
      console.error('DynamoDB ScanItems Error:', error);
      throw error;
    }
  }

  // Delete Item
  async deleteItem(key) {
    try {
      const params = {
        TableName: this.tableName,
        Key: marshall(key)
      };
      await this.client.send(new DeleteItemCommand(params));
      return { success: true };
    } catch (error) {
      console.error('DynamoDB DeleteItem Error:', error);
      throw error;
    }
  }
}

module.exports = DynamoDBService;
