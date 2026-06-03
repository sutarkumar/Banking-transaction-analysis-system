# Banking Transaction Analysis System

All documentation is located in the `/docs` folder.

## Quick Links

- [Setup Instructions](./docs/SETUP_INSTRUCTIONS.md) - Step-by-step setup guide
- [API Documentation](./docs/api/API_DOCUMENTATION.md) - Complete API reference
- [AWS Deployment Guide](./docs/aws/DEPLOYMENT.md) - Production deployment
- [DynamoDB Schema](./docs/aws/DYNAMODB_SCHEMA.md) - Database design

## Quick Start

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with AWS credentials
npm install
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Visit `http://localhost:3000` to access the application.

## Architecture

```
┌─────────────┐
│   React     │
│  Frontend   │
└──────┬──────┘
       │ HTTP
┌──────▼──────────┐         ┌─────────────┐
│   Express.js    │◄───────►│  DynamoDB   │
│    Backend      │         └─────────────┘
└──────┬──────────┘
       │
       ├─────► S3 (File Storage)
       ├─────► Lambda (Processing)
       ├─────► Textract (OCR)
       ├─────► SES (Email)
       └─────► SNS (Events)
```

## Features

✅ User Authentication
✅ Dashboard with Analytics
✅ Transaction Management
✅ Bank Statement Upload
✅ Email Processing
✅ CSV Reports
✅ Responsive Design
✅ Dark Mode Support

## Tech Stack

- **Frontend:** React, Tailwind CSS, Recharts
- **Backend:** Node.js, Express
- **Database:** DynamoDB
- **Cloud:** AWS (Lambda, S3, SES, Textract, SNS)
- **Auth:** JWT
- **File Upload:** Multer

## Project Structure

```
banking-system/
├── backend/              # Node.js Backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── lambda/           # AWS Lambda Functions
│   └── package.json
├── frontend/             # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── context/
│   └── package.json
├── docs/                 # Documentation
│   ├── api/
│   ├── aws/
│   └── SETUP_INSTRUCTIONS.md
└── README.md
```

## Next Steps

1. Read [Setup Instructions](./docs/SETUP_INSTRUCTIONS.md)
2. Follow the backend setup
3. Follow the frontend setup
4. Review [API Documentation](./docs/api/API_DOCUMENTATION.md)
5. Deploy to AWS following [Deployment Guide](./docs/aws/DEPLOYMENT.md)

---

For more information, see the complete documentation in the `/docs` folder.
