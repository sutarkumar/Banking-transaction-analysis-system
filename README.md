# Banking Transaction Analysis System

A production-ready full-stack personal banking transaction analysis system built with React, Node.js, and AWS.

## Features

✨ **User Features:**
- User Authentication (Register/Login/Logout)
- Dashboard with comprehensive analytics
- Transaction history with search and filters
- Bank statement upload (PDF/Image/Excel)
- Auto-processing of banking emails
- CSV report generation
- Dark mode support
- Responsive design

📊 **Analytics Features:**
- Total Income & Expense tracking
- Monthly trend analysis
- Category-wise spending breakdown
- Merchant-wise analytics
- Interactive charts and graphs

🔐 **Security:**
- JWT-based authentication
- Password hashing with bcryptjs
- Input validation
- Rate limiting
- CORS protection

## Tech Stack

### Frontend
- React.js 18
- React Router v6
- Tailwind CSS
- Recharts (Charts & Graphs)
- Axios (API Client)
- React Icons
- Date-fns

### Backend
- Node.js
- Express.js
- AWS SDK v3
- JWT Authentication
- Multer (File Upload)

### Database & Storage
- DynamoDB (Transaction & User data)
- S3 (File storage)
- Athena (Analytics queries)

### AWS Services
- **SES** - Email receiving
- **Lambda** - Serverless processing
- **Textract** - Document analysis
- **SNS** - Event processing
- **CloudWatch** - Monitoring
- **IAM** - Access management

## Project Structure

```
banking-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/       # Express middleware
│   │   ├── models/           # Data models
│   │   ├── routes/           # API routes
│   │   ├── utils/            # Utility functions
│   │   ├── validators/       # Input validation
│   │   └── server.js         # Main server file
│   ├── lambda/
│   │   ├── email-processing/ # Email Lambda
│   │   └── transaction-analysis/ # Analysis Lambda
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── hooks/            # Custom hooks
│   │   ├── context/          # React context
│   │   ├── utils/            # Utility functions
│   │   ├── config/           # Config files
│   │   ├── styles/           # CSS files
│   │   └── App.js            # Main app
│   ├── package.json
│   └── .env.example
├── docs/
│   ├── api/                  # API documentation
│   └── aws/                  # AWS deployment guide
└── README.md
```

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- AWS Account with appropriate permissions
- Git

## Installation

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your AWS credentials and configuration:

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-secret-key-here
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
DYNAMODB_TABLE_USERS=banking-users
DYNAMODB_TABLE_TRANSACTIONS=banking-transactions
S3_BUCKET_UPLOADS=banking-uploads
S3_BUCKET_REPORTS=banking-reports
CORS_ORIGIN=http://localhost:3000
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm start
```

## API Documentation

### Authentication Endpoints

**POST** `/api/auth/register`
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**POST** `/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Transaction Endpoints

**GET** `/api/transactions` - Get user transactions
**POST** `/api/transactions` - Create transaction
**GET** `/api/transactions/:id` - Get transaction
**PUT** `/api/transactions/:id` - Update transaction
**DELETE** `/api/transactions/:id` - Delete transaction
**GET** `/api/transactions/search` - Search transactions

### Analytics Endpoints

**GET** `/api/analytics/dashboard` - Dashboard statistics
**GET** `/api/analytics/monthly` - Monthly analytics
**GET** `/api/analytics/category` - Category analytics
**GET** `/api/analytics/merchant` - Merchant analytics

### Upload Endpoints

**POST** `/api/uploads/statement` - Upload bank statement
**GET** `/api/uploads/history` - Upload history

## AWS Setup

Refer to [AWS Deployment Guide](./docs/aws/DEPLOYMENT.md) for comprehensive AWS configuration.

### Quick AWS Setup:

1. **DynamoDB Tables**
   - Create `banking-users` table
   - Create `banking-transactions` table
   - Create `banking-uploads` table

2. **S3 Buckets**
   - Create `banking-uploads` bucket
   - Create `banking-reports` bucket

3. **Lambda Functions**
   - Deploy email-processing Lambda
   - Deploy transaction-analysis Lambda

4. **SES Configuration**
   - Verify email addresses
   - Set receipt rules

5. **SNS Topics**
   - Create `banking-transactions` topic
   - Subscribe Lambda functions

## DynamoDB Schema

See [DynamoDB Schema Documentation](./docs/aws/DYNAMODB_SCHEMA.md) for detailed table structures.

## Deployment

### Backend Deployment (AWS Lambda/EC2)

```bash
npm run build
# Deploy to AWS Lambda or EC2
```

### Frontend Deployment (CloudFront/S3)

```bash
npm run build
# Deploy build folder to S3
# Configure CloudFront CDN
```

## Environment Variables

### Backend (.env)
```
NODE_ENV=development|production
PORT=5000
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
DYNAMODB_TABLE_USERS=banking-users
DYNAMODB_TABLE_TRANSACTIONS=banking-transactions
DYNAMODB_TABLE_UPLOADS=banking-uploads
S3_BUCKET_UPLOADS=banking-uploads
S3_BUCKET_REPORTS=banking-reports
SES_EMAIL_SENDER=noreply@banking.example.com
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Development

### Code Style
- ESLint configuration included
- Run `npm run lint` to check code style

### Git Workflow
1. Create feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -m "Add feature"`
3. Push to remote: `git push origin feature/feature-name`
4. Create pull request

## Troubleshooting

### AWS Connection Issues
- Verify AWS credentials in .env
- Check IAM permissions
- Ensure DynamoDB tables exist
- Verify S3 bucket names

### Lambda Function Issues
- Check CloudWatch logs
- Verify function permissions
- Check SNS topic configuration
- Verify event mapping

### CORS Issues
- Check CORS_ORIGIN in backend .env
- Verify frontend URL matches

## Performance Optimization

- Database query optimization with DynamoDB indexes
- S3 CloudFront CDN for static assets
- Lambda concurrency optimization
- React component lazy loading
- API request caching

## Security Best Practices

✅ JWT token expiration
✅ Password hashing with bcryptjs
✅ Input validation with Joi
✅ Rate limiting
✅ CORS protection
✅ Helmet security headers
✅ AWS IAM least privilege
✅ Environment variable management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or support:
- Create an issue on GitHub
- Email: support@bankingsystem.com
- Documentation: See `/docs` folder

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Two-factor authentication
- [ ] Budget planning features
- [ ] Advanced fraud detection
- [ ] Investment tracking
- [ ] Bill splitting
- [ ] Multi-currency support

---

Made with ❤️ by the Banking Analytics Team
