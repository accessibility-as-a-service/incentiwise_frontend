# API Documentation

## Overview

Incentiwise uses a RESTful API architecture with Axios for HTTP communication. All API calls are
centralized through a configured Axios instance with interceptors for authentication and error
handling.

## Base Configuration

### Axios Instance

```typescript
// src/app/api/axios.ts
import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor for authentication
api.interceptors.request.use((config) => {
    const token = getAuthToken(); // Get from cookies/localStorage
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Handle unauthorized access
            redirectToLogin();
        }
        return Promise.reject(error);
    },
);
```

## API Endpoints

### Authentication

#### Login

```typescript
POST /api/auth/login
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "employee"
    },
    "token": "jwt_token_here"
  }
}
```

#### Logout

```typescript
POST /api/auth/logout
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### Forgot Password

```typescript
POST /api/auth/forgot-password
Content-Type: application/json

Request Body:
{
  "email": "user@example.com"
}

Response:
{
  "success": true,
  "message": "Password reset email sent"
}
```

### User Management

#### Get Current User

```typescript
GET /api/me/profile
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "avatar": "https://example.com/avatar.jpg",
    "role": "employee",
    "department": "Engineering",
    "points": 1500,
    "badges": [...]
  }
}
```

#### Update Profile

```typescript
PUT /api/me/profile
Authorization: Bearer <token>
Content-Type: multipart/form-data

Request Body:
{
  "name": "John Doe",
  "avatar": File,
  "bio": "Software Engineer"
}

Response:
{
  "success": true,
  "data": {
    "id": "user_id",
    "name": "John Doe",
    "avatar": "https://example.com/avatar.jpg",
    "bio": "Software Engineer"
  }
}
```

### Appreciations

#### Get Appreciations Feed

```typescript
GET /api/feed/appreciations
Authorization: Bearer <token>
Query Parameters:
- page: number (default: 1)
- limit: number (default: 10)
- filter: string (optional)

Response:
{
  "success": true,
  "data": {
    "appreciations": [
      {
        "id": "appreciation_id",
        "message": "Great work on the project!",
        "sender": {
          "id": "sender_id",
          "name": "Jane Smith",
          "avatar": "https://example.com/avatar.jpg"
        },
        "receiver": {
          "id": "receiver_id",
          "name": "John Doe",
          "avatar": "https://example.com/avatar.jpg"
        },
        "reactions": [
          {
            "type": "love",
            "count": 5,
            "users": [...]
          }
        ],
        "comments": [...],
        "images": [...],
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

#### Send Appreciation

```typescript
POST /api/feed/appreciations
Authorization: Bearer <token>
Content-Type: multipart/form-data

Request Body:
{
  "receiver_id": "receiver_id",
  "message": "Great work on the project!",
  "images": [File, File], // Optional
  "is_anonymous": false
}

Response:
{
  "success": true,
  "data": {
    "id": "appreciation_id",
    "message": "Great work on the project!",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

#### Add Reaction

```typescript
POST /api/feed/appreciations/{appreciation_id}/reactions
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "type": "love" // love, clap, cheer, wow
}

Response:
{
  "success": true,
  "data": {
    "reaction": {
      "type": "love",
      "count": 6
    }
  }
}
```

### Rewards & Badges

#### Get Badges

```typescript
GET /api/rewards/badges
Authorization: Bearer <token>
Query Parameters:
- page: number
- limit: number
- category: string (optional)

Response:
{
  "success": true,
  "data": {
    "badges": [
      {
        "id": "badge_id",
        "name": "Team Player",
        "description": "Awarded for excellent teamwork",
        "image": "https://example.com/badge.png",
        "category": "teamwork",
        "points": 100,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Badge

```typescript
POST /api/rewards/badges
Authorization: Bearer <token>
Content-Type: multipart/form-data

Request Body:
{
  "name": "Innovation Award",
  "description": "Awarded for innovative solutions",
  "image": File,
  "category": "innovation",
  "points": 150
}

Response:
{
  "success": true,
  "data": {
    "id": "badge_id",
    "name": "Innovation Award",
    "description": "Awarded for innovative solutions",
    "image": "https://example.com/badge.png",
    "category": "innovation",
    "points": 150
  }
}
```

#### Award Badge

```typescript
POST /api/rewards/badges/{badge_id}/award
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "user_id": "user_id",
  "message": "Congratulations on your innovation!"
}

Response:
{
  "success": true,
  "data": {
    "award": {
      "id": "award_id",
      "badge": {...},
      "user": {...},
      "awarded_by": {...},
      "message": "Congratulations on your innovation!",
      "awarded_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Leaderboards

#### Get Leaderboard

```typescript
GET /api/leaderboards
Authorization: Bearer <token>
Query Parameters:
- period: string (weekly, monthly, yearly)
- department: string (optional)

Response:
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "user": {
          "id": "user_id",
          "name": "John Doe",
          "avatar": "https://example.com/avatar.jpg",
          "department": "Engineering"
        },
        "points": 2500,
        "appreciations_received": 25,
        "badges_earned": 8
      }
    ],
    "period": "monthly",
    "last_updated": "2024-01-15T10:30:00Z"
  }
}
```

### Organization Management

#### Get Employees

```typescript
GET /api/people/employees
Authorization: Bearer <token>
Query Parameters:
- page: number
- limit: number
- department: string (optional)
- search: string (optional)

Response:
{
  "success": true,
  "data": {
    "employees": [
      {
        "id": "employee_id",
        "name": "John Doe",
        "email": "john@example.com",
        "avatar": "https://example.com/avatar.jpg",
        "department": "Engineering",
        "role": "employee",
        "points": 1500,
        "badges": [...],
        "joined_at": "2023-01-15T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Get Departments

```typescript
GET /api/people/departments
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "departments": [
      {
        "id": "dept_id",
        "name": "Engineering",
        "manager": {
          "id": "manager_id",
          "name": "Jane Smith"
        },
        "employee_count": 25,
        "created_at": "2023-01-15T10:30:00Z"
      }
    ]
  }
}
```

### Notifications

#### Get Notifications

```typescript
GET /api/notifications
Authorization: Bearer <token>
Query Parameters:
- page: number
- limit: number
- unread_only: boolean (optional)

Response:
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notification_id",
        "type": "appreciation_received",
        "title": "You received an appreciation",
        "message": "Jane Smith appreciated your work",
        "data": {
          "appreciation_id": "appreciation_id",
          "sender_name": "Jane Smith"
        },
        "is_read": false,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Mark Notification as Read

```typescript
PUT /api/notifications/{notification_id}/read
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "notification": {
      "id": "notification_id",
      "is_read": true
    }
  }
}
```

### Culture Management

#### Get Team Requests

```typescript
GET /api/culture/team-requests
Authorization: Bearer <token>
Query Parameters:
- status: string (pending, approved, rejected)
- page: number
- limit: number

Response:
{
  "success": true,
  "data": {
    "requests": [
      {
        "id": "request_id",
        "title": "Team Lunch",
        "description": "Monthly team lunch for bonding",
        "requested_by": {
          "id": "user_id",
          "name": "John Doe"
        },
        "department": "Engineering",
        "budget": 500,
        "status": "pending",
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Create Team Request

```typescript
POST /api/culture/team-requests
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "title": "Team Building Event",
  "description": "Outdoor team building activity",
  "budget": 1000,
  "department": "Engineering"
}

Response:
{
  "success": true,
  "data": {
    "id": "request_id",
    "title": "Team Building Event",
    "status": "pending"
  }
}
```

### Marketplace

#### Get Products

```typescript
GET /api/marketplace/products
Authorization: Bearer <token>
Query Parameters:
- category: string (optional)
- price_min: number (optional)
- price_max: number (optional)
- page: number
- limit: number

Response:
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "product_id",
        "name": "Gift Card",
        "description": "Amazon gift card",
        "image": "https://example.com/product.jpg",
        "price": 500,
        "category": "gift_cards",
        "available": true,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Purchase Product

```typescript
POST /api/marketplace/products/{product_id}/purchase
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "quantity": 1,
  "shipping_address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001"
  }
}

Response:
{
  "success": true,
  "data": {
    "order": {
      "id": "order_id",
      "product": {...},
      "quantity": 1,
      "total_points": 500,
      "status": "pending",
      "created_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

## Error Handling

### Error Response Format

```typescript
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "message": "Email is required"
    }
  }
}
```

### Common Error Codes

- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input data
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `INTERNAL_SERVER_ERROR`: Server error

## Rate Limiting

- **Authentication endpoints**: 5 requests per minute
- **General API endpoints**: 100 requests per minute
- **File upload endpoints**: 10 requests per minute

## Pagination

All list endpoints support pagination with the following parameters:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

Response includes pagination metadata:

```typescript
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "pages": 15,
    "has_next": true,
    "has_prev": false
  }
}
```

## File Upload

### Supported Formats

- **Images**: JPG, PNG, WebP (max 5MB)
- **Documents**: PDF (max 10MB)

### Upload Endpoint

```typescript
POST /api/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

Request Body:
{
  "file": File,
  "type": "avatar" // avatar, badge, appreciation
}

Response:
{
  "success": true,
  "data": {
    "url": "https://example.com/uploads/file.jpg",
    "filename": "file.jpg",
    "size": 1024000
  }
}
```

## WebSocket Events (Real-time)

For real-time features like notifications and live updates:

### Connection

```typescript
const socket = new WebSocket('wss://api.incentiwise.com/ws');

socket.onopen = () => {
    // Send authentication
    socket.send(
        JSON.stringify({
            type: 'auth',
            token: 'your_jwt_token',
        }),
    );
};
```

### Event Types

- `appreciation_received`: New appreciation
- `badge_awarded`: Badge awarded
- `notification`: New notification
- `leaderboard_update`: Leaderboard changes

### Event Format

```typescript
{
  "type": "appreciation_received",
  "data": {
    "appreciation_id": "appreciation_id",
    "sender_name": "Jane Smith",
    "message": "Great work!"
  }
}
```

## Testing

### Test Environment

- **Base URL**: `https://staging-api.incentiwise.com`
- **Test User**: `test@incentiwise.com`
- **Test Password**: `test123`

### Postman Collection

Import the Postman collection from `docs/postman/Incentiwise_API.postman_collection.json` for
testing all endpoints.

## SDK Usage

### JavaScript/TypeScript

```typescript
import { IncentiwiseAPI } from '@incentiwise/sdk';

const api = new IncentiwiseAPI({
    baseURL: 'https://api.incentiwise.com',
    token: 'your_jwt_token',
});

// Get appreciations
const appreciations = await api.feed.getAppreciations();

// Send appreciation
const appreciation = await api.feed.sendAppreciation({
    receiver_id: 'user_id',
    message: 'Great work!',
});
```

---

For more detailed information about specific endpoints or integration examples, please refer to the
individual service files in `src/services/`.
