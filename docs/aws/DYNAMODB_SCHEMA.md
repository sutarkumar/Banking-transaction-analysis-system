# DynamoDB Schema Documentation

## Tables Overview

### 1. banking-users Table

Stores user account information and preferences.

**Partition Key:** `userId` (String)

**Attributes:**
```
{
  userId: String (PK),
  email: String (GSI),
  password: String (hashed),
  firstName: String,
  lastName: String,
  phone: String,
  address: String,
  createdAt: String (ISO 8601),
  updatedAt: String (ISO 8601),
  isActive: Boolean,
  preferences: {
    theme: String (light/dark),
    notifications: Boolean,
    currency: String (USD/INR/etc)
  }
}
```

**Indexes:**
- Global Secondary Index on `email` for quick lookups

**TTL:** None

---

### 2. banking-transactions Table

Stores all user transactions.

**Partition Key:** `userId` (String)
**Sort Key:** `transactionId` (String)

**Attributes:**
```
{
  userId: String (PK),
  transactionId: String (SK),
  date: String (ISO 8601),
  amount: Number,
  type: String (credit/debit),
  merchant: String,
  category: String (grocery/dining/shopping/etc),
  description: String,
  reference: String,
  source: String (manual/email/upload),
  uploadId: String (FK to banking-uploads),
  processed: Boolean,
  createdAt: String (ISO 8601),
  updatedAt: String (ISO 8601)
}
```

**Indexes:**
- Local Secondary Index on `category` for category queries
- Local Secondary Index on `merchant` for merchant queries

**Query Examples:**
- Get all transactions for a user: `userId = :userId`
- Get transactions by date range: `userId = :userId AND date BETWEEN :start AND :end`

---

### 3. banking-uploads Table

Tracks uploaded bank statements and extracted data.

**Partition Key:** `userId` (String)
**Sort Key:** `uploadId` (String)

**Attributes:**
```
{
  userId: String (PK),
  uploadId: String (SK),
  fileName: String,
  fileSize: Number,
  source: String (email/manual/api),
  emailFrom: String,
  emailSubject: String,
  status: String (processing/completed/error),
  textractJobId: String,
  transactionCount: Number,
  error: String,
  s3Key: String,
  createdAt: String (ISO 8601),
  updatedAt: String (ISO 8601)
}
```

**Indexes:**
- Global Secondary Index on `status` for tracking processing

---

## Table Creation Scripts

### Using AWS CLI

```bash
# Create Users Table
aws dynamodb create-table \
    --table-name banking-users \
    --attribute-definitions \
        AttributeName=userId,AttributeType=S \
        AttributeName=email,AttributeType=S \
    --key-schema \
        AttributeName=userId,KeyType=HASH \
    --global-secondary-indexes \
        IndexName=email-index,Keys=[{AttributeName=email,KeyType=HASH}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5 \
    --region us-east-1

# Create Transactions Table
aws dynamodb create-table \
    --table-name banking-transactions \
    --attribute-definitions \
        AttributeName=userId,AttributeType=S \
        AttributeName=transactionId,AttributeType=S \
        AttributeName=category,AttributeType=S \
        AttributeName=merchant,AttributeType=S \
    --key-schema \
        AttributeName=userId,KeyType=HASH \
        AttributeName=transactionId,KeyType=RANGE \
    --local-secondary-indexes \
        IndexName=category-index,Keys=[{AttributeName=userId,KeyType=HASH},{AttributeName=category,KeyType=RANGE}],Projection={ProjectionType=ALL} \
        IndexName=merchant-index,Keys=[{AttributeName=userId,KeyType=HASH},{AttributeName=merchant,KeyType=RANGE}],Projection={ProjectionType=ALL} \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5 \
    --region us-east-1

# Create Uploads Table
aws dynamodb create-table \
    --table-name banking-uploads \
    --attribute-definitions \
        AttributeName=userId,AttributeType=S \
        AttributeName=uploadId,AttributeType=S \
        AttributeName=status,AttributeType=S \
    --key-schema \
        AttributeName=userId,KeyType=HASH \
        AttributeName=uploadId,KeyType=RANGE \
    --global-secondary-indexes \
        IndexName=status-index,Keys=[{AttributeName=status,KeyType=HASH}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5 \
    --region us-east-1
```

## Query Patterns

### Get User by Email
```
IndexName: email-index
KeyConditionExpression: email = :email
```

### Get User Transactions
```
KeyConditionExpression: userId = :userId
```

### Get Transactions by Category
```
IndexName: category-index
KeyConditionExpression: userId = :userId AND category = :category
```

### Get Processing Uploads
```
IndexName: status-index
KeyConditionExpression: #status = :status
ExpressionAttributeNames: { '#status': 'status' }
ExpressionAttributeValues: { ':status': 'processing' }
```

## Capacity Planning

### Read/Write Capacity Units

| Table | Read Units | Write Units | Notes |
|-------|-----------|------------|-------|
| banking-users | 5 | 5 | Light traffic |
| banking-transactions | 10 | 10 | Heavy read, moderate write |
| banking-uploads | 5 | 5 | Moderate traffic |

### Cost Estimation
- On-demand pricing: $1.25/million read units, $6.25/million write units
- Reserved capacity: Significant savings for predictable traffic

## Best Practices

1. **Data Partitioning**: Use `userId` as partition key for even distribution
2. **Sparse Indexes**: Use sparse GSIs for optional attributes
3. **TTL**: Consider TTL for temporary records
4. **Batch Operations**: Use batch operations for bulk inserts
5. **Exponential Backoff**: Implement retry logic for throttled requests
6. **Monitoring**: Use CloudWatch for metrics monitoring

## Migration

### From SQL Database
```javascript
const migrateUsersToDb = async () => {
  const users = await sqlQuery('SELECT * FROM users');
  
  for (const user of users) {
    await dynamoDBService.createItem({
      userId: user.id,
      email: user.email,
      password: user.password_hash,
      // ... other fields
    });
  }
};
```

## Backup & Recovery

Enable point-in-time recovery:
```bash
aws dynamodb update-continuous-backups \
    --table-name banking-transactions \
    --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true \
    --region us-east-1
```

Create on-demand backup:
```bash
aws dynamodb create-backup \
    --table-name banking-transactions \
    --backup-name transactions-backup-$(date +%s) \
    --region us-east-1
```
