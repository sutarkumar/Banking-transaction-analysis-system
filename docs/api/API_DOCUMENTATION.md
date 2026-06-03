# API Documentation

## Base URL

```
http://localhost:5000/api
```

## Authentication

All protected endpoints require JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

All responses follow this format:

```json
{
  "success": true/false,
  "message": "Descriptive message",
  "data": { /* response data */ }
}
```

## Error Responses

```json
{
  "success": false,
  "message": "Error description",
  "errors": [ /* validation errors */ ]
}
```

---

## Authentication Endpoints

### Register User

**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- 400: Validation error
- 409: Email already registered

---

### Login User

**POST** `/auth/login`

Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- 401: Invalid credentials

---

### Verify Token

**GET** `/auth/verify`

Verify JWT token validity.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "user": { /* user data */ }
  }
}
```

**Errors:**
- 401: Token expired or invalid

---

## User Endpoints

### Get User Profile

**GET** `/users/profile`

Get current user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1 (555) 123-4567",
      "address": "123 Main St, City",
      "preferences": {
        "theme": "light",
        "notifications": true,
        "currency": "USD"
      }
    }
  }
}
```

---

### Update User Profile

**PUT** `/users/profile`

Update user profile information.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1 (555) 123-4567",
  "address": "123 Main St, City"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { /* updated user */ }
}
```

---

## Transaction Endpoints

### Get All Transactions

**GET** `/transactions`

Get paginated user transactions.

**Query Parameters:**
```
?limit=20&offset=0
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "userId": "550e8400...",
        "transactionId": "123e4567...",
        "date": "2024-01-15T10:30:00Z",
        "amount": 50.00,
        "type": "debit",
        "merchant": "Starbucks",
        "category": "dining",
        "description": "Coffee",
        "reference": "TXN123456"
      }
    ],
    "hasMore": true,
    "nextOffset": 20
  }
}
```

---

### Create Transaction

**POST** `/transactions`

Create a new transaction.

**Request Body:**
```json
{
  "date": "2024-01-15",
  "amount": 50.00,
  "type": "debit",
  "merchant": "Starbucks",
  "category": "dining",
  "description": "Morning coffee",
  "reference": "TXN123456"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "transaction": { /* transaction data */ }
  }
}
```

---

### Update Transaction

**PUT** `/transactions/:transactionId`

Update an existing transaction.

**Request Body:**
```json
{
  "amount": 55.00,
  "category": "dining",
  "description": "Updated description"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Transaction updated successfully",
  "data": { /* updated transaction */ }
}
```

---

### Delete Transaction

**DELETE** `/transactions/:transactionId`

Delete a transaction.

**Response (200):**
```json
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

---

### Search Transactions

**GET** `/transactions/search`

Search transactions with filters.

**Query Parameters:**
```
?merchant=Starbucks&category=dining&type=debit&minAmount=10&maxAmount=100&startDate=2024-01-01&endDate=2024-01-31&limit=20&offset=0
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "transactions": [ /* filtered transactions */ ],
    "count": 5
  }
}
```

---

## Analytics Endpoints

### Get Dashboard Statistics

**GET** `/analytics/dashboard`

Get overall dashboard statistics for a date range.

**Query Parameters:**
```
?startDate=2024-01-01&endDate=2024-01-31
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2024-01-01T00:00:00Z",
      "end": "2024-01-31T23:59:59Z"
    },
    "statistics": {
      "totalTransactions": 45,
      "totalIncome": 5000.00,
      "totalExpense": 2500.00,
      "avgTransaction": 166.67,
      "byCategory": {
        "dining": 500.00,
        "shopping": 1200.00,
        "utilities": 800.00
      },
      "byMerchant": {
        "Starbucks": 150.00,
        "Amazon": 800.00
      },
      "byMonth": {
        "2024-01": { "income": 5000.00, "expense": 2500.00 }
      }
    }
  }
}
```

---

### Get Monthly Analytics

**GET** `/analytics/monthly`

Get monthly analytics for specified period.

**Query Parameters:**
```
?months=12
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "monthlyAnalytics": [
      {
        "month": "2024-01",
        "income": 5000.00,
        "expense": 2500.00,
        "transactions": 45
      },
      {
        "month": "2024-02",
        "income": 4500.00,
        "expense": 2200.00,
        "transactions": 38
      }
    ]
  }
}
```

---

### Get Category Analytics

**GET** `/analytics/category`

Get spending breakdown by category.

**Query Parameters:**
```
?startDate=2024-01-01&endDate=2024-01-31
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "categoryAnalytics": [
      {
        "category": "dining",
        "amount": 500.00,
        "percentage": "20.00"
      },
      {
        "category": "shopping",
        "amount": 1200.00,
        "percentage": "48.00"
      }
    ]
  }
}
```

---

### Get Merchant Analytics

**GET** `/analytics/merchant`

Get top merchants by spending.

**Query Parameters:**
```
?limit=10&startDate=2024-01-01&endDate=2024-01-31
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "merchantAnalytics": [
      {
        "merchant": "Amazon",
        "amount": 800.00,
        "percentage": "32.00"
      },
      {
        "merchant": "Starbucks",
        "amount": 150.00,
        "percentage": "6.00"
      }
    ]
  }
}
```

---

## Upload Endpoints

### Upload Bank Statement

**POST** `/uploads/statement`

Upload a bank statement file (PDF/Image/Excel).

**Request:**
- Content-Type: `multipart/form-data`
- File field: `file` (required)

**Response (201):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "uploadId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "statement.pdf",
    "fileSize": 1024000,
    "s3Key": "uploads/550e8400.../statement.pdf",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- 400: Invalid file type or size

---

### Get Upload History

**GET** `/uploads/history`

Get user's upload history.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "uploads": [
      {
        "key": "uploads/user-id/upload-id/statement.pdf",
        "size": 1024000,
        "lastModified": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

## Report Endpoints

### Generate Report

**POST** `/reports/generate`

Generate CSV report of transactions.

**Request Body:**
```json
{
  "startDate": "2024-01-01T00:00:00Z",
  "endDate": "2024-01-31T23:59:59Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Report generated successfully",
  "data": {
    "reportId": "550e8400-e29b-41d4-a716-446655440000",
    "fileName": "report-550e8400.csv",
    "rowCount": 45,
    "s3Key": "reports/user-id/550e8400.csv",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Too Many Requests |
| 500 | Server Error |

## Rate Limiting

- General endpoints: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Pagination

Use `limit` and `offset` query parameters:
```
?limit=20&offset=0
```

Maximum limit: 100
