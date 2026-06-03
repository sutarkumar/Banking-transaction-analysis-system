# Setup Instructions

## Quick Start Guide

Follow these steps to get the Banking Transaction Analysis System running locally.

## Prerequisites

Before starting, ensure you have:

- Node.js v18 or higher
- npm v9 or higher
- AWS Account with CLI configured
- Git
- A code editor (VS Code recommended)

## 1. Backend Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/banking-system.git
cd banking-system/backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your AWS credentials:

```env
# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1

# JWT Configuration
JWT_SECRET=your-super-secret-key-minimum-32-characters-long

# DynamoDB Table Names
DYNAMODB_TABLE_USERS=banking-users-dev
DYNAMODB_TABLE_TRANSACTIONS=banking-transactions-dev
DYNAMODB_TABLE_UPLOADS=banking-uploads-dev

# S3 Bucket Names
S3_BUCKET_UPLOADS=banking-uploads-dev
S3_BUCKET_REPORTS=banking-reports-dev

# CORS
CORS_ORIGIN=http://localhost:3000

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Step 4: Set Up DynamoDB Tables

Using AWS CLI:

```bash
# Create Users Table
aws dynamodb create-table \
  --table-name banking-users-dev \
  --attribute-definitions \
    AttributeName=userId,AttributeType=S \
    AttributeName=email,AttributeType=S \
  --key-schema \
    AttributeName=userId,KeyType=HASH \
  --global-secondary-indexes \
    IndexName=email-index,Keys=[{AttributeName=email,KeyType=HASH}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1

# Create Transactions Table
aws dynamodb create-table \
  --table-name banking-transactions-dev \
  --attribute-definitions \
    AttributeName=userId,AttributeType=S \
    AttributeName=transactionId,AttributeType=S \
  --key-schema \
    AttributeName=userId,KeyType=HASH \
    AttributeName=transactionId,KeyType=RANGE \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1

# Create Uploads Table
aws dynamodb create-table \
  --table-name banking-uploads-dev \
  --attribute-definitions \
    AttributeName=userId,AttributeType=S \
    AttributeName=uploadId,AttributeType=S \
  --key-schema \
    AttributeName=userId,KeyType=HASH \
    AttributeName=uploadId,KeyType=RANGE \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1
```

Or use AWS Console:
1. Go to DynamoDB
2. Click "Create table"
3. Follow the table creation wizard

### Step 5: Create S3 Buckets

```bash
# Create upload bucket
aws s3 mb s3://banking-uploads-dev --region us-east-1

# Create reports bucket
aws s3 mb s3://banking-reports-dev --region us-east-1
```

### Step 6: Start Backend Server

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm start
```

Backend will run at: `http://localhost:5000`

Output will show:
```
╔════════════════════════════════════════════════╗
║  Banking Transaction Analysis System           ║
║  Backend Server Running                        ║
╠════════════════════════════════════════════════╣
║  Port:     5000                                ║
║  Env:      DEVELOPMENT                         ║
║  Region:   us-east-1                           ║
╚════════════════════════════════════════════════╝
```

## 2. Frontend Setup

### Step 1: Navigate to Frontend

```bash
cd ../frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

### Step 4: Start Frontend Development Server

```bash
npm start
```

Frontend will open at: `http://localhost:3000`

## 3. Testing the System

### Create Test Account

1. Go to `http://localhost:3000`
2. Click "Create Account"
3. Fill in registration form:
   - Email: `test@example.com`
   - Password: `TestPassword123`
   - First Name: `Test`
   - Last Name: `User`
4. Click "Create Account"

### Test Features

**Dashboard:**
- View overview statistics
- Check monthly trends
- See category breakdown

**Transactions:**
- View all transactions
- Search and filter transactions
- Create new transaction
- Edit existing transaction
- Delete transaction

**Upload:**
- Upload bank statements (PDF/Image/Excel)
- Track upload status
- View upload history

**Profile:**
- View profile information
- Update personal details
- Manage preferences

**Analytics:**
- View monthly analytics
- Category-wise breakdown
- Merchant analytics
- Top spenders

## 4. API Testing

### Using cURL

#### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

#### Login User

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123"
  }'
```

#### Get Dashboard Stats

```bash
curl -X GET http://localhost:5000/api/analytics/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman

1. Download [Postman](https://www.postman.com/downloads/)
2. Import the API collection: `docs/api/postman-collection.json`
3. Set environment variable: `api_url=http://localhost:5000/api`
4. Start testing endpoints

## 5. Development Workflow

### Code Structure

```
backend/src/
├── config/       - Configuration files
├── controllers/  - Business logic
├── middleware/   - Express middleware
├── models/       - Data models
├── routes/       - API routes
├── utils/        - Helper functions
└── validators/   - Input validation
```

### Making Changes

1. Create a new branch: `git checkout -b feature/feature-name`
2. Make your changes
3. Test your changes
4. Commit: `git commit -m "Add feature"`
5. Push: `git push origin feature/feature-name`
6. Create pull request

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Linting

```bash
# Check code style
npm run lint

# Fix code style issues
npm run lint:fix
```

## 6. Database Operations

### View DynamoDB Data

Using AWS CLI:

```bash
# List all users
aws dynamodb scan --table-name banking-users-dev --region us-east-1

# Query user transactions
aws dynamodb query \
  --table-name banking-transactions-dev \
  --key-condition-expression "userId = :userId" \
  --expression-attribute-values '{":userId":{"S":"YOUR_USER_ID"}}' \
  --region us-east-1
```

Using AWS Console:
1. Go to DynamoDB
2. Click "Tables"
3. Select table
4. Click "Explore table items"

### Backup Data

```bash
aws dynamodb create-backup \
  --table-name banking-transactions-dev \
  --backup-name transactions-backup-$(date +%s) \
  --region us-east-1
```

## 7. Troubleshooting

### Port Already in Use

**Backend:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

**Frontend:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### AWS Connection Error

```
✗ AWS DynamoDB connection failed: Missing credentials
```

**Solution:**
- Verify AWS credentials in `.env`
- Run `aws configure` to set credentials
- Check IAM permissions

### CORS Error

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**
- Verify `CORS_ORIGIN` in backend `.env` matches frontend URL
- Ensure frontend is accessing correct backend URL
- Check browser console for actual error

### Blank Dashboard

**Solution:**
- Check browser console for errors
- Verify API token in localStorage
- Check backend logs
- Ensure DynamoDB tables exist

## 8. Production Deployment

### Deploy Backend

See [AWS Deployment Guide](../aws/DEPLOYMENT.md) for comprehensive deployment instructions.

Quick steps:
1. Build backend: `npm run build`
2. Deploy to Lambda/EC2
3. Configure environment variables
4. Set up monitoring

### Deploy Frontend

1. Build frontend: `npm run build`
2. Upload to S3: `aws s3 sync build/ s3://your-bucket`
3. Configure CloudFront CDN
4. Set up custom domain

## 9. Next Steps

- Read [API Documentation](../api/API_DOCUMENTATION.md)
- Review [AWS Deployment Guide](../aws/DEPLOYMENT.md)
- Check [DynamoDB Schema](../aws/DYNAMODB_SCHEMA.md)
- Explore [GitHub Repository](https://github.com)

## 10. Support & Resources

- **Documentation:** See `/docs` folder
- **Issues:** Create issue on GitHub
- **Email:** support@banking.example.com
- **Community:** Join our Discord server

---

Happy coding! 🚀
